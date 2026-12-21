import "server-only";
import { updateTag } from "next/cache";
import { POSTS_TAG, postTag } from "@/lib/cache-tags";

// The one function that refreshes the site after a change to an article.
// Every action that changes what the site shows of an article calls it.
//
// It expires two tags (src/lib/cache-tags.ts):
// - postTag(postId): the article's own page and its slugs, which feed its
//   hreflang links and the link to its other language;
// - POSTS_TAG: every listing that may show it (home, journal, its season,
//   room and category pages, related stories), the room counts, the static
//   params, and the slugs that found no article (it may answer them now).
//
// updateTag expires them at once: the next visit, Any's own included, waits
// for fresh data instead of seeing the old version (read-your-own-writes).
// It also renders the current studio page again and clears the browser's
// cache of pages, so the list and the dashboard show the change. It only
// works inside a Server Action.
export function revalidatePost(postId: string): void {
  updateTag(POSTS_TAG);
  updateTag(postTag(postId));
}
