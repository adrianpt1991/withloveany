import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import type { Role } from "./roles";

// Permissions for the endpoints of Better Auth's admin plugin (list users,
// change a role, ban, and so on). Their HTTP routes, /api/auth/admin/*, are
// off (disabledPaths in src/lib/auth.ts): users are managed in
// /studio/users, by our own Server Actions. Only admins may manage users;
// what editors can do in /studio is checked by our own role rules
// (src/lib/auth/roles.ts), not here.
//
// No secrets: the server config and the browser client both import it.

export const ac = createAccessControl(defaultStatements);

export const accessRoles = {
  reader: ac.newRole({ user: [], session: [] }),
  editor: ac.newRole({ user: [], session: [] }),
  admin: ac.newRole(adminAc.statements),
} satisfies Record<Role, unknown>;
