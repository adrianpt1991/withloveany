import "server-only";
import { and, asc, desc, eq, ilike, max, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { isAdminEmail, toRole } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";
import { getAdminEmails } from "@/lib/env";
import { countPages, escapeLikePattern } from "./post-list";
import { type StudioUser, USERS_PER_PAGE, type UserListParams } from "./user-list";

// The users as /studio/users lists them. Admins only, and not cached: the
// list must show each role as it is now.

// One page of the list.
export type StudioUserList = {
  users: StudioUser[];
  // How many users match the role and the search, on every page.
  total: number;
  // The page shown: the one asked for, or the last one if it asked for more.
  page: number;
  pageCount: number;
};

// The users with a role and a name or email, newest first, one page at a
// time.
export async function getStudioUsers({
  role,
  query,
  page,
}: UserListParams): Promise<StudioUserList> {
  await requireRole("admin", "/studio/users");

  // and() leaves out the conditions that are undefined. ILIKE ignores case;
  // the search travels as a query parameter, never inside the SQL.
  const pattern = query ? `%${escapeLikePattern(query)}%` : undefined;
  const where = and(
    role ? eq(users.role, role) : undefined,
    pattern ? or(ilike(users.name, pattern), ilike(users.email, pattern)) : undefined,
  );

  const total = await db.$count(users, where);
  const pageCount = countPages(total, USERS_PER_PAGE);
  const currentPage = Math.min(page, pageCount);

  // Each user's sessions, summed up. users has no "last access": the closest
  // is the last time a session was renewed, which Better Auth does at most
  // once a day while it is used. Signing out deletes the session, and with
  // it that date.
  const activity = db
    .select({
      userId: sessions.userId,
      lastSeenAt: max(sessions.updatedAt).as("last_seen_at"),
      activeSessions: sql<number>`count(*) filter (where ${sessions.expiresAt} > now())`
        .mapWith(Number)
        .as("active_sessions"),
    })
    .from(sessions)
    .groupBy(sessions.userId)
    .as("activity");

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      role: users.role,
      createdAt: users.createdAt,
      // LEFT JOIN: null for a user without sessions.
      lastSeenAt: activity.lastSeenAt,
      activeSessions: activity.activeSessions,
    })
    .from(users)
    .leftJoin(activity, eq(activity.userId, users.id))
    .where(where)
    // The id breaks ties, so no user moves between pages.
    .orderBy(desc(users.createdAt), asc(users.id))
    .limit(USERS_PER_PAGE)
    .offset((currentPage - 1) * USERS_PER_PAGE);

  const adminEmails = getAdminEmails();

  return {
    users: rows.map((row) => ({
      ...row,
      role: toRole(row.role),
      activeSessions: row.activeSessions ?? 0,
      configuredAdmin: isAdminEmail(row.email, adminEmails),
    })),
    total,
    page: currentPage,
    pageCount,
  };
}
