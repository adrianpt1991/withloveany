// Cache tags. The read functions in src/lib/posts.ts and src/lib/taxonomy.ts
// attach them with cacheTag(); code that changes content invalidates them with
// updateTag() or revalidateTag() (next/cache), so the next visit reads fresh data.

// Entries that depend on which posts are published or on what a listing shows:
// listings, room counts, static params, and slug lookups that found nothing.
export const POSTS_TAG = "posts";

// Entries that hold one post: its page data and its slugs.
export function postTag(postId: string): string {
  return `post:${postId}`;
}

// Entries that show the names or slugs of seasons, rooms, categories or tags.
export const TAXONOMY_TAG = "taxonomy";
