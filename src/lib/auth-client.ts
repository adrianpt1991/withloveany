import { createAuthClient } from "better-auth/react";

// The Better Auth client for Client Components: sign-in, sign-out and the
// useSession hook. It calls /api/auth on the same origin, so it needs no base
// URL, and it holds no secrets.
export const authClient = createAuthClient();
