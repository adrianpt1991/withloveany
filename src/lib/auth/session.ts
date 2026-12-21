import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";
import { signInUrl } from "./callback-url";
import { checkAccess, type Role, toRole } from "./roles";

// The signed-in user, as the rest of the site sees them: only what pages need.
// It leaves out the session itself, whose token must never reach the browser.
export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
};

// Reads the session cookie and looks the session and its user up in the
// database. Null when nobody is signed in, the session has expired, or an
// admin has closed it (/studio/users).
//
// Always from the database, never from Better Auth's cookie cache
// (disableCookieCache), even if the cache is turned on one day: the role
// decides what a request may do, and a cached copy could keep a role that an
// admin has just taken away for minutes.
//
// It reads the request, so a page that calls it renders on every request,
// behind a <Suspense> boundary. React's cache() runs it once per request,
// however many components call it.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const requestHeaders = await headers();
  // Better Auth reads the current time to check whether the session has
  // expired. With Partial Prefetching (next.config.ts), headers() can resolve
  // during a prerender (a prefetch, or the dev check of instant navigations),
  // where reading the time is an error. io() stops every prerender here: the
  // session is only read for a real request.
  await io();
  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableCookieCache: true },
  });
  if (!session) {
    return null;
  }

  const { id, name, email, image, role } = session.user;
  return { id, name, email, image: image ?? null, role: toRole(role) };
});

// The real protection of a private page: call it at the start of the page
// (not only in its layout, which does not run again on every navigation) and
// in every Server Action or data function behind it. The proxy only redirects
// visitors without a session cookie, which anyone can forge.
//
// A Server Component does not know its own URL, so the page passes it as
// callbackUrl, the path to come back to after signing in.

// Any signed-in user. Without a session, sends the visitor to sign in.
export async function requireUser(callbackUrl: string): Promise<CurrentUser> {
  return requireAccess("reader", callbackUrl);
}

// A signed-in user with at least this role. Without a session, sends the
// visitor to sign in; with a lower role, answers 404, as if the page did not
// exist.
export async function requireRole(
  minimum: Exclude<Role, "reader">,
  callbackUrl: string,
): Promise<CurrentUser> {
  return requireAccess(minimum, callbackUrl);
}

async function requireAccess(minimum: Role, callbackUrl: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  const access = checkAccess(user?.role ?? null, minimum);

  // redirect() and notFound() throw: they stop the render here. user is null
  // exactly when access is "sign-in"; checking both lets TypeScript know.
  if (access === "sign-in" || user === null) {
    redirect(signInUrl(callbackUrl));
  }
  if (access === "not-found") {
    notFound();
  }

  return user;
}
