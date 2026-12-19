import { getSessionCookie } from "better-auth/cookies";
import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { signInUrl } from "./lib/auth/callback-url";

const handleI18nRouting = createMiddleware(routing);

// Runs before every page. Two jobs, by path:
// - /studio has no language prefix, so next-intl must not touch it. It only
//   checks that a session cookie exists, and otherwise sends the visitor to
//   sign in with a real redirect.
// - Everything else goes to next-intl, which serves English without a prefix
//   and Spanish under /es.
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/studio" || pathname.startsWith("/studio/")) {
    // An optimistic check, not protection: the cookie may have expired, or be
    // forged, because nothing here reads the database. The studio pages check
    // the session and the role on the server (requireRole in
    // src/lib/auth/session.ts).
    if (!getSessionCookie(request)) {
      return NextResponse.redirect(new URL(signInUrl(pathname + search), request.url));
    }
    return NextResponse.next();
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
