import "server-only";
import type { Season, SeasonThemes } from "@/config/site";
import { db } from "@/db";
import { seasonThemes } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { toSeasonThemes } from "@/lib/content/season-theme";

export type StudioSeasonThemes = {
  themes: SeasonThemes;
  // The seasons with colors of their own, saved in /studio/settings: only
  // these have something to restore.
  customized: Season[];
};

// The seasons' colors as /studio/settings edits them. Unlike
// getSeasonThemes(), which serves the public site, not cached.
export async function getStudioSeasonThemes(): Promise<StudioSeasonThemes> {
  await requireRole("admin", "/studio/settings");
  const rows = await db.select().from(seasonThemes);
  return { themes: toSeasonThemes(rows), customized: rows.map((row) => row.season) };
}
