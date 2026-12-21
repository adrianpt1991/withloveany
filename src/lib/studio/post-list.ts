import { POST_STATUSES, type PostStatus } from "@/lib/content/types";
import type { PostSummary } from "./post-summary";

// The studio's list of articles, /studio/posts: what its URL means and the
// URLs of its tabs and pages. Pure code, so the tests can run it; the queries
// are in posts.ts.

export const POSTS_PER_PAGE = 20;

// Longer searches are cut: no title is that long.
export const MAX_QUERY_LENGTH = 100;

// What the list shows, as its URL says: ?status=draft&q=hydrangea&page=2.
export type PostListParams = {
  // undefined: every status.
  status?: PostStatus;
  // Part of a title, in any language. undefined: no search.
  query?: string;
  // From 1.
  page: number;
};

// An article as the list shows it.
export type StudioPost = PostSummary & {
  // The season's name in the studio's language. null: all year.
  season: string | null;
  // The author's name. null: no author, as the sample posts and the posts
  // of a deleted user.
  author: string | null;
};

type SearchParams = Record<string, string | string[] | undefined>;

// Reads the list's URL. Unknown values (?status=foo, ?page=0) and repeated
// ones (?q=a&q=b, which arrive as an array) count as "not set": a hand-edited
// URL shows more articles, never an error.
export function parsePostListParams(searchParams: SearchParams): PostListParams {
  const { status, q, page } = searchParams;

  const query = typeof q === "string" ? q.trim().slice(0, MAX_QUERY_LENGTH).trim() : "";
  const pageNumber = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;

  return {
    status: POST_STATUSES.find((value) => value === status),
    query: query === "" ? undefined : query,
    // A number too large to be exact (more than 15 digits) is not a page.
    page: Number.isSafeInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1,
  };
}

// The URL of a list, without the values that are the default:
// /studio/posts?status=draft, not /studio/posts?status=draft&q=&page=1.
export function postListHref({ status, query, page = 1 }: Partial<PostListParams>): string {
  const search = new URLSearchParams();
  if (status) search.set("status", status);
  if (query) search.set("q", query);
  if (page > 1) search.set("page", String(page));

  const queryString = search.toString();
  return queryString === "" ? "/studio/posts" : `/studio/posts?${queryString}`;
}

// How many pages a list of `total` items has, `perPage` to a page: the
// articles here, the users in user-list.ts. At least 1: an empty list is one
// empty page.
export function countPages(total: number, perPage = POSTS_PER_PAGE): number {
  return Math.max(1, Math.ceil(total / perPage));
}

// In a LIKE or ILIKE pattern, % and _ are wildcards and \ escapes them.
// Escaped, they match themselves: a search for "50%" finds "50%", not every
// title that starts with "50".
export function escapeLikePattern(text: string): string {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}
