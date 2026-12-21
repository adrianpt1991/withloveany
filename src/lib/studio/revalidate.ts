import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { POSTS_TAG, postTag } from "@/lib/cache-tags";

// The one function that refreshes the site after a change to an article.
// Every action that changes what the site shows of an article calls it, and
// so does the cron job that publishes scheduled articles.
//
// It expires two tags (src/lib/cache-tags.ts):
// - postTag(postId): the article's own page and its slugs, which feed its
//   hreflang links and the link to its other language;
// - POSTS_TAG: every listing that may show it (home, journal, its season,
//   room and category pages, related stories), the room counts, the static
//   params, and the slugs that found no article (it may answer them now).
//
// Both ways expire them at once: the next visit, Any's own included, waits
// for fresh data instead of seeing the old version. A stale page would show
// the home page without the new article, or "page not found" at its address.
//
// - "action", from a Server Action: updateTag, which also renders the
//   current studio page again and clears the browser's cache of pages, so
//   the list and the dashboard show the change (read-your-own-writes). It
//   only works inside a Server Action.
// - "route", from a Route Handler such as the cron job: updateTag is not
//   available there, and revalidateTag with expire: 0 does the same on the
//   server. Nobody's browser is waiting for the answer.
export function revalidatePost(postId: string, caller: "action" | "route" = "action"): void {
  for (const tag of [POSTS_TAG, postTag(postId)]) {
    if (caller === "action") {
      updateTag(tag);
    } else {
      revalidateTag(tag, { expire: 0 });
    }
  }
}
