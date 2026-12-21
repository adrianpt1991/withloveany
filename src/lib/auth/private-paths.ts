import { routing } from "@/i18n/routing";

// The paths that need a session, for the optimistic redirect in src/proxy.ts.
// They decide only where to send a visitor without a session cookie; the
// pages themselves check the session on the server (src/lib/auth/session.ts).

// /studio and everything under it. It has no language prefix.
export function isStudioPath(pathname: string): boolean {
  return pathname === "/studio" || pathname.startsWith("/studio/");
}

// /account in any language (/account, /es/account, /en/account) and
// everything under it.
export function isAccountPath(pathname: string): boolean {
  return firstSegment(pathname) === "account";
}

// The studio's preview of an article, /preview/[id], in any language.
export function isPreviewPath(pathname: string): boolean {
  return firstSegment(pathname) === "preview";
}

// The first segment of a path after its language prefix, if it has one:
// "account" for /es/account/saved.
function firstSegment(pathname: string): string | undefined {
  const [, first, second] = pathname.split("/");
  const locales: readonly string[] = routing.locales;
  return locales.includes(first) ? second : first;
}
