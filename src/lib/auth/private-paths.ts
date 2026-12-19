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
  const [, first, second] = pathname.split("/");
  const locales: readonly string[] = routing.locales;
  const segment = locales.includes(first) ? second : first;
  return segment === "account";
}
