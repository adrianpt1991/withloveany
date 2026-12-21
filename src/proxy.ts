import { getSessionCookie } from "better-auth/cookies";
import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { signInUrl } from "./lib/auth/callback-url";
import { isAccountPath, isPreviewPath, isStudioPath } from "./lib/auth/private-paths";

const handleI18nRouting = createMiddleware(routing);

// Runs before every page. Two jobs:
// - Private pages (/studio, /account, /preview) only check that a session
//   cookie exists, and otherwise send the visitor to sign in with a real
//   redirect.
// - next-intl serves English without a prefix and Spanish under /es. /studio
//   has no language prefix, so next-intl must not touch it.
//
// The cookie check is optimistic, not protection: the cookie may have expired,
// or be forged, because nothing here reads the database. The private pages
// check the session and the role on the server (src/lib/auth/session.ts).
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = getSessionCookie(request) !== null;

  if (isStudioPath(pathname)) {
    return hasSessionCookie ? NextResponse.next() : redirectToSignIn(request);
  }

  if ((isAccountPath(pathname) || isPreviewPath(pathname)) && !hasSessionCookie) {
    return redirectToSignIn(request);
  }

  return handleI18nRouting(request);
}

// To the sign-in page in the language of the path, coming back to it after.
function redirectToSignIn(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(signInUrl(pathname + search), request.url));
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
