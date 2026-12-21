import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultSiteSettings, type SiteSettings } from "@/config/site";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { SITE_SETTINGS_TAG } from "@/lib/cache-tags";

// The site settings Any changes in /studio/settings, or the defaults in the
// code (defaultSiteSettings) while they have never been saved.
//
// Cached, and it must be: the root layout reads it for data-season, so every
// page does. A database read that is not cached is request-time work, and
// Next.js would need a <Suspense> boundary above it to prerender anything,
// but nothing can sit above <html>. Cached, the settings are part of every
// page's static shell, and the tag ties every page to them: saving the
// settings (revalidateSiteSettings) expires them all at once.
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(SITE_SETTINGS_TAG);
  const [row] = await db.select().from(siteSettings).limit(1);
  return row ? toSiteSettings(row) : defaultSiteSettings;
}

// The row, in the shape the site uses.
export function toSiteSettings(row: typeof siteSettings.$inferSelect): SiteSettings {
  return {
    activeSeason: row.activeSeason,
    activeSeasonYear: row.activeSeasonYear,
    spanishPublished: row.spanishPublished,
    featuredVideoId: row.featuredVideoId,
    social: {
      youtube: row.youtubeUrl,
      instagram: row.instagramUrl,
      pinterest: row.pinterestUrl,
    },
  };
}
