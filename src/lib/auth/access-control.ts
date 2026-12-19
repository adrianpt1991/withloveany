import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import type { Role } from "./roles";

// Permissions for the endpoints of Better Auth's admin plugin
// (/api/auth/admin/*: list users, change a role, ban, and so on). Better Auth
// checks them on the server. Only admins may manage users; what editors can do
// in /studio is checked by our own role rules (src/lib/auth/roles.ts), not
// here.
//
// No secrets: the server config and the browser client both import it.

export const ac = createAccessControl(defaultStatements);

export const accessRoles = {
  reader: ac.newRole({ user: [], session: [] }),
  editor: ac.newRole({ user: [], session: [] }),
  admin: ac.newRole(adminAc.statements),
} satisfies Record<Role, unknown>;
