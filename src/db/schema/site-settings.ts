import { sql } from "drizzle-orm";
import { boolean, check, integer, pgTable, text } from "drizzle-orm/pg-core";
import { seasonKeyEnum } from "./enums";

// The settings Any changes from /studio/settings: the active season, the
// social links, the featured video and the language switcher.
//
// One row at most. The primary key keeps id unique, and the check allows
// only 1, so a second row has nowhere to go; saving is an upsert on id 1.
// No row at all is fine: the site then uses defaultSiteSettings
// (src/config/site.ts), so a new database needs no seed.
//
// The columns have no defaults on purpose: the default values live in the
// code, in one place, and the row is always written whole.
export const siteSettings = pgTable(
  "site_settings",
  {
    id: integer("id").primaryKey().default(1),
    activeSeason: seasonKeyEnum("active_season").notNull(),
    activeSeasonYear: integer("active_season_year").notNull(),
    // null hides the link.
    youtubeUrl: text("youtube_url"),
    instagramUrl: text("instagram_url"),
    pinterestUrl: text("pinterest_url"),
    // The video's id, e.g. "tBnpcFHDqdI", not its URL.
    featuredVideoId: text("featured_video_id").notNull(),
    spanishPublished: boolean("spanish_published").notNull(),
  },
  (t) => [check("site_settings_singleton", sql`${t.id} = 1`)],
);
