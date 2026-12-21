"use server";

import "server-only";
import { asc, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import * as z from "zod";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { type Role, ROLES } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";
import { getAdminEmails } from "@/lib/env";
import { type RoleChangeError, roleChangeError } from "./user-rules";

// The actions of /studio/users. Admins only: each one checks the role again
// on the server, whatever the page showed. A Server Action is an endpoint
// anyone can call with a POST, without the page.
//
// Nothing here touches the site's cache: the site does not show roles.
// refresh() renders the list again in the action's answer, so it shows each
// role and session as they are now, whether the change was made or refused.

const userIdSchema = z.uuid();

const roleChangeSchema = z.object({
  userId: userIdSchema,
  role: z.enum(ROLES),
});

// A key of Studio.users.role.errors. invalid: a tampered request.
type ChangeUserRoleError = RoleChangeError | "notFound" | "invalid" | "saveFailed";

export type ChangeUserRoleState = {
  error?: ChangeUserRoleError;
  // Shows the "Rol cambiado" toast.
  saved?: { role: Role };
} | null;

// Changes a user's role, under the rules of user-rules.ts. The change
// applies on the user's next request, without closing their sessions: every
// request reads the role from the database (getCurrentUser).
export async function changeUserRole(
  _previousState: ChangeUserRoleState,
  formData: FormData,
): Promise<ChangeUserRoleState> {
  const actor = await requireRole("admin", "/studio/users");

  const input = roleChangeSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!input.success) {
    return { error: "invalid" };
  }
  const { userId, role } = input.data;

  // The rules check it too; this way an admin's own role never opens a
  // transaction.
  if (userId === actor.id) {
    return { error: "ownRole" };
  }

  let error: ChangeUserRoleError | undefined;
  try {
    error = await db.transaction(async (tx) => {
      // Every admin, locked until the transaction ends. Two admins demoting
      // each other at once: the second waits here, then sees the first's
      // change and is refused (lastAdmin), instead of both going through
      // and leaving no admin. In id order, so two transactions always take
      // the locks in the same order.
      const admins = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.role, "admin"))
        .orderBy(asc(users.id))
        .for("update");

      const [target] = await tx
        .select({ id: users.id, email: users.email, role: users.role })
        .from(users)
        .where(eq(users.id, userId))
        .for("update");

      if (!target) {
        return "notFound";
      }

      const refused = roleChangeError({
        actorId: actor.id,
        adminIds: admins.map((admin) => admin.id),
        target,
        newRole: role,
        adminEmails: getAdminEmails(),
      });
      if (refused) {
        return refused;
      }

      // The same role: nothing to change, and nothing to refuse.
      if (target.role !== role) {
        await tx.update(users).set({ role }).where(eq(users.id, userId));
      }
      return undefined;
    });
  } catch (cause) {
    console.error("Could not change a user's role:", cause);
    return { error: "saveFailed" };
  }

  refresh();
  return error ? { error } : { saved: { role } };
}

export type CloseUserSessionsState = {
  // A key of Studio.users.sessions.errors.
  error?: "ownSessions" | "notFound" | "invalid" | "closeFailed";
  // How many sessions were closed: shows the toast.
  closed?: number;
} | null;

// Signs a user out everywhere: deletes all their sessions. With no cookie
// cache, their next request finds no session and asks them to sign in
// again. Not for oneself: "Salir" in the user menu does that.
export async function closeUserSessions(
  _previousState: CloseUserSessionsState,
  formData: FormData,
): Promise<CloseUserSessionsState> {
  const actor = await requireRole("admin", "/studio/users");

  const userId = userIdSchema.safeParse(formData.get("userId"));
  if (!userId.success) {
    return { error: "invalid" };
  }
  if (userId.data === actor.id) {
    return { error: "ownSessions" };
  }

  let closed: number | null;
  try {
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId.data));
    closed = user
      ? (
          await db
            .delete(sessions)
            .where(eq(sessions.userId, userId.data))
            .returning({ id: sessions.id })
        ).length
      : null;
  } catch (cause) {
    console.error("Could not close a user's sessions:", cause);
    return { error: "closeFailed" };
  }

  refresh();
  return closed === null ? { error: "notFound" } : { closed };
}
