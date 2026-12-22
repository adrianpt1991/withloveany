import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import {
  POSTS_TAG,
  postTag,
  SEASON_THEMES_TAG,
  SITE_SETTINGS_TAG,
  TAXONOMY_TAG,
} from "@/lib/cache-tags";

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

// The one function that refreshes the site after a change to the taxonomy:
// a room, category or tag created, edited, moved or deleted. Only from a
// Server Action (/studio/taxonomy, or a tag created from an article's
// settings).
//
// It expires TAXONOMY_TAG (src/lib/cache-tags.ts), which every read of the
// site that shows a term's name, slug, photo or order carries:
// - the lists of terms (getRooms, getCategories): the home page's rooms, the
//   rooms page, the journal's filters, and the static params of the room
//   and category pages;
// - the term pages and their hreflang links (get*BySlug, get*Slugs),
//   including the slugs that found nothing, which a new term may answer now;
// - the posts (getPosts, getPostBySlug): cards and articles show the names
//   of their season and rooms.
//
// A single tag for all of it, on purpose: the taxonomy changes seldom and
// the site is small, so refreshing every page that shows a term costs less
// than keeping finer tags right. As in revalidatePost, updateTag makes the
// next visit wait for fresh data, and renders the current studio page again.
export function revalidateTaxonomy(): void {
  updateTag(TAXONOMY_TAG);
}

// The one function that refreshes the site after the settings are saved in
// /studio/settings. Only from a Server Action.
//
// It expires SITE_SETTINGS_TAG (src/lib/cache-tags.ts), the tag of
// getSiteSettings(). Every page of the site reads the settings in its root
// layout (data-season), so every page carries the tag and is rendered again
// on its next visit, with the new season, links, video and switcher.
//
// No other tag: the home page asks getPosts for the active season's posts
// with the season as an argument, so a new season is a different cache
// entry, read fresh, and the taxonomy does not change.
export function revalidateSiteSettings(): void {
  updateTag(SITE_SETTINGS_TAG);
}

// The one function that refreshes the site after a season's colors are saved
// or restored in /studio/settings. Only from a Server Action.
//
// It expires SEASON_THEMES_TAG (src/lib/cache-tags.ts), the tag of
// getSeasonThemes(). The root layouts write the colors of the four seasons in
// the <head> of every page, so every page is rendered again on its next
// visit, whichever season changed. The studio's layout does it too: the
// colors of the active season's cards change with the action's answer.
export function revalidateSeasonThemes(): void {
  updateTag(SEASON_THEMES_TAG);
}
