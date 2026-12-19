import { routing } from "@/i18n/routing";

// Any origin works: it only lets new URL() parse a path. The .invalid domain
// can never exist, so it cannot be confused with a real site.
const BASE = "https://callback.invalid";

const SIGN_IN_PATHS = ["/sign-in", ...routing.locales.map((locale) => `/${locale}/sign-in`)];

// Where to send the reader after signing in, taken from the callbackUrl
// query parameter. Only paths on this site are kept, so nobody can turn the
// sign-in page into a link that ends on another website (an open redirect).
// Anything else becomes "/". Better Auth checks it again on the server.
export function safeCallbackUrl(value: string | string[] | undefined): string {
  // An absolute URL, "javascript:…", or a repeated parameter (an array).
  if (typeof value !== "string" || !value.startsWith("/")) {
    return "/";
  }

  // The URL parser reads the path as a browser would: "//evil.example",
  // "/\evil.example" and "/<tab>/evil.example" all point to another host.
  let url: URL;
  try {
    url = new URL(value, BASE);
  } catch {
    return "/";
  }
  if (url.origin !== BASE) {
    return "/";
  }

  const path = url.pathname;
  if (
    // Encoded slashes: Better Auth rejects them, so the sign-in would fail.
    /%2f|%5c/i.test(path) ||
    // The auth endpoints, and the sign-in page itself, which would loop.
    path === "/api" ||
    path.startsWith("/api/") ||
    SIGN_IN_PATHS.includes(path)
  ) {
    return "/";
  }

  return path + url.search + url.hash;
}
