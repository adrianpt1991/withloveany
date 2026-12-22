import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { seasonKeyEnum } from "./enums";

// The accent colors of the seasons that no longer use the ones in the code.
//
// One row per season at most: the season is the primary key. A season without
// a row uses defaultSeasonThemes (src/config/site.ts), so a new database needs
// no seed, and deleting a row restores the original colors.
//
// Each color is "#rrggbb". Whoever reads them checks that again (see
// toSeasonThemes in src/lib/content/season-theme.ts): they end up inside CSS.
export const seasonThemes = pgTable("season_themes", {
  season: seasonKeyEnum("season").primaryKey(),
  accent: text("accent").notNull(),
  accentSoft: text("accent_soft").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
