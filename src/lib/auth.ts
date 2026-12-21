import "server-only";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
// The build without Kysely, which only direct database connections need.
import { betterAuth } from "better-auth/minimal";
import { admin } from "better-auth/plugins";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";
import { ac, accessRoles } from "@/lib/auth/access-control";
import { isAdminEmail } from "@/lib/auth/roles";
import {
  getAdminEmails,
  getBetterAuthSecret,
  getGoogleClientId,
  getGoogleClientSecret,
  getSiteUrl,
} from "@/lib/env";

// Read once, when the server starts: a malformed list stops it right away.
const adminEmails = getAdminEmails();

// Roles (src/lib/auth/roles.ts), with the role and ban fields of the users
// table. Users are managed from /studio/users, by Server Actions that apply
// the site's own rules (src/lib/studio/user-actions.ts).
const adminPlugin = admin({
  ac,
  roles: accessRoles,
  defaultRole: "reader",
  adminRoles: ["admin"],
});

// The Better Auth server: sign-in with Google only, with users and sessions
// in Postgres. src/app/api/auth/[...all]/route.ts serves its endpoints, and
// server code calls auth.api directly.
export const auth = betterAuth({
  // Builds the Google callback URL and is the only trusted origin. On preview
  // deployments SITE_URL is the production domain: Google sends the user back
  // to production, which cannot finish a sign-in that started elsewhere. So
  // sign-in only works locally and in production.
  baseURL: getSiteUrl(),
  secret: getBetterAuthSecret(),
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
    schema: { users, sessions, accounts, verifications },
  }),
  advanced: {
    // Postgres generates the ids (gen_random_uuid()), as for posts.
    database: { generateId: "uuid" },
  },
  // Off by default; explicit, because readers only sign in with Google.
  emailAndPassword: { enabled: false },
  socialProviders: {
    google: {
      clientId: getGoogleClientId(),
      clientSecret: getGoogleClientSecret(),
      // Google always asks which account to use, which helps on shared devices.
      prompt: "select_account",
    },
  },
  // Errors that happen before Better Auth can read where the sign-in started,
  // such as a missing or expired state, go to the sign-in page with ?error=…
  // instead of Better Auth's own error page. The others go to the
  // errorCallbackURL the sign-in page passes.
  onAPIError: { errorURL: "/sign-in" },
  account: {
    // The site never calls Google APIs, but Better Auth stores the tokens
    // anyway: encrypted, a leaked database does not expose them.
    encryptOAuthTokens: true,
  },
  plugins: [adminPlugin],
  // The admin plugin's HTTP endpoints (/api/auth/admin/set-role,
  // remove-user, impersonate-user…) answer 404. An admin could call them with
  // fetch() and skip the rules of /studio/users: not changing their own role,
  // never leaving the site without an admin, not touching ADMIN_EMAILS.
  // Nothing on the site uses them. Only the router checks this list: the
  // server can still call auth.api.
  disabledPaths: Object.values(adminPlugin.endpoints).map((endpoint) => endpoint.path),
  // session.cookieCache stays off (Better Auth's default): every request
  // reads the session and the user's role from the database, so a new role
  // or closed sessions apply on the user's next request. With the cache on,
  // a signed cookie would keep the old role for up to its maxAge; see
  // getCurrentUser() in src/lib/auth/session.ts before turning it on.
  // ADMIN_EMAILS makes the first admins. It only promotes, never demotes: an
  // admin demoted later from /studio keeps the role they are given there, as
  // long as their email is also removed from the list. Only verified emails
  // count, so nobody becomes admin with an address that Google did not confirm
  // is theirs.
  databaseHooks: {
    user: {
      create: {
        // Runs after the admin plugin's own hook, which sets the default role:
        // a listed user is created as admin.
        before: async (user) => {
          if (user.emailVerified && isAdminEmail(user.email, adminEmails)) {
            return { data: { role: "admin" } };
          }
        },
      },
    },
    session: {
      create: {
        // Every sign-in creates a session: an existing user whose email was
        // added to ADMIN_EMAILS later becomes admin here. Changes nothing
        // otherwise. Emails are compared in lowercase: Better Auth stores them
        // so, and getAdminEmails() returns them so.
        after: async (session) => {
          await db
            .update(users)
            .set({ role: "admin" })
            .where(
              and(
                eq(users.id, session.userId),
                ne(users.role, "admin"),
                eq(users.emailVerified, true),
                inArray(users.email, adminEmails),
              ),
            );
        },
      },
    },
  },
});
