import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Every Better Auth endpoint under /api/auth: sign-in, the Google callback,
// get-session, sign-out… Outside [locale], and the proxy's matcher skips /api,
// so next-intl never redirects or rewrites these URLs.
export const { GET, POST } = toNextJsHandler(auth);
