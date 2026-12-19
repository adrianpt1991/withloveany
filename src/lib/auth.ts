import "server-only";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
// The build without Kysely, which only direct database connections need.
import { betterAuth } from "better-auth/minimal";
import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";
import {
  getBetterAuthSecret,
  getGoogleClientId,
  getGoogleClientSecret,
  getSiteUrl,
} from "@/lib/env";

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
});
