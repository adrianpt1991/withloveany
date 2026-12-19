// The roles of the site and the rules that compare them. Pure code with no
// imports: the server, the browser, the database schema and the tests all use
// it.
//
// These rules only decide; they protect nothing by themselves. Pages are
// protected on the server, which reads the role from the database on every
// request.

// Ordered from least to most access: each role can do everything the roles
// before it can.
export const ROLES = ["reader", "editor", "admin"] as const;

export type Role = (typeof ROLES)[number];

function isRole(value: unknown): value is Role {
  return ROLES.includes(value as Role);
}

// Reads a role stored by Better Auth. Anything unknown, such as null or
// "editor,admin", becomes "reader": when in doubt, the least access.
export function toRole(value: string | null | undefined): Role {
  return isRole(value) ? value : "reader";
}

// Whether a role reaches a minimum: hasRole("admin", "editor") is true.
export function hasRole(role: Role, minimum: Role): boolean {
  return ROLES.indexOf(role) >= ROLES.indexOf(minimum);
}

// Whether an email is in the ADMIN_EMAILS list, which getAdminEmails() in
// src/lib/env.ts returns already in lowercase.
export function isAdminEmail(email: string, adminEmails: readonly string[]): boolean {
  return adminEmails.includes(email.trim().toLowerCase());
}
