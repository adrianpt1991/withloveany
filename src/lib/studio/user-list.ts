import { type Role, ROLES } from "@/lib/auth/roles";
import { MAX_QUERY_LENGTH } from "./post-list";

// The studio's list of users, /studio/users: what its URL means and the URLs
// of its tabs and pages. Pure code, so the tests can run it; the query is in
// users.ts.

export const USERS_PER_PAGE = 20;

// What the list shows, as its URL says: ?role=editor&q=ana&page=2.
export type UserListParams = {
  // undefined: every role.
  role?: Role;
  // Part of a name or an email. undefined: no search.
  query?: string;
  // From 1.
  page: number;
};

// A user as the list shows them.
export type StudioUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  createdAt: Date;
  // The last time one of their sessions was used, to the day (Better Auth
  // renews a session at most once a day). null: no session left, as after
  // signing out.
  lastSeenAt: Date | null;
  // Sessions not expired yet: browsers where they are signed in.
  activeSessions: number;
  // Their email is in ADMIN_EMAILS: admin at each sign-in, whatever is set
  // here, so the studio does not change their role.
  configuredAdmin: boolean;
};

type SearchParams = Record<string, string | string[] | undefined>;

// Reads the list's URL, as parsePostListParams does: unknown or repeated
// values count as "not set".
export function parseUserListParams(searchParams: SearchParams): UserListParams {
  const { role, q, page } = searchParams;

  const query = typeof q === "string" ? q.trim().slice(0, MAX_QUERY_LENGTH).trim() : "";
  const pageNumber = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;

  return {
    role: ROLES.find((value) => value === role),
    query: query === "" ? undefined : query,
    page: Number.isSafeInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1,
  };
}

// The URL of a list, without the values that are the default.
export function userListHref({ role, query, page = 1 }: Partial<UserListParams>): string {
  const search = new URLSearchParams();
  if (role) search.set("role", role);
  if (query) search.set("q", query);
  if (page > 1) search.set("page", String(page));

  const queryString = search.toString();
  return queryString === "" ? "/studio/users" : `/studio/users?${queryString}`;
}
