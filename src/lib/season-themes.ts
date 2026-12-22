import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { SeasonThemes } from "@/config/site";
import { db } from "@/db";
import { seasonThemes } from "@/db/schema";
import { SEASON_THEMES_TAG } from "@/lib/cache-tags";
import { toSeasonThemes } from "@/lib/content/season-theme";

// The accent colors of the four seasons: the saved ones, or the defaults in
// the code (defaultSeasonThemes) for the seasons without a row.
//
// Cached for the same reason as getSiteSettings (src/lib/site-settings.ts):
// the root layout reads it, so it is part of every page's static shell.
export async function getSeasonThemes(): Promise<SeasonThemes> {
  "use cache";
  cacheLife("max");
  cacheTag(SEASON_THEMES_TAG);
  return toSeasonThemes(await db.select().from(seasonThemes));
}
