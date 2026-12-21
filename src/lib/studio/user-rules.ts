import { isAdminEmail, type Role } from "@/lib/auth/roles";

// The rules for changing a user's role from /studio/users. Pure code, so the
// tests can run it; changeUserRole (user-actions.ts) applies it inside a
// transaction, with the admins' rows locked, so the facts it receives cannot
// change before the update.

// Why a change is refused, as keys of Studio.users.role.errors:
// - ownRole: an admin changing their own role. Another admin has to do it,
//   so nobody demotes themselves by mistake;
// - notAllowed: the admin acting is no longer one (demoted meanwhile);
// - configuredAdmin: the user's email is in ADMIN_EMAILS, which makes them
//   admin at each sign-in: a change here would not last;
// - lastAdmin: the site would be left without any admin.
export type RoleChangeError = "ownRole" | "notAllowed" | "configuredAdmin" | "lastAdmin";

export type RoleChange = {
  // The admin making the change.
  actorId: string;
  // Every admin right now.
  adminIds: string[];
  target: { id: string; email: string };
  newRole: Role;
  adminEmails: readonly string[];
};

export function roleChangeError({
  actorId,
  adminIds,
  target,
  newRole,
  adminEmails,
}: RoleChange): RoleChangeError | null {
  if (target.id === actorId) {
    return "ownRole";
  }
  if (isAdminEmail(target.email, adminEmails)) {
    return "configuredAdmin";
  }
  // Before notAllowed, which is also true then: when two admins demote each
  // other at once, the second change finds its actor demoted and its target
  // the only admin left. Saying why it matters is more useful.
  const remainingAdmins = adminIds.filter((id) => id !== target.id || newRole === "admin");
  if (remainingAdmins.length === 0) {
    return "lastAdmin";
  }
  if (!adminIds.includes(actorId)) {
    return "notAllowed";
  }
  return null;
}
