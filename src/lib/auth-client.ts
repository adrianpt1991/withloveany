import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, accessRoles } from "@/lib/auth/access-control";

// The Better Auth client for Client Components: sign-in, sign-out and the
// useSession hook, whose user carries its role. It calls /api/auth on the same
// origin, so it needs no base URL, and it holds no secrets.
export const authClient = createAuthClient({
  plugins: [adminClient({ ac, roles: accessRoles })],
});
