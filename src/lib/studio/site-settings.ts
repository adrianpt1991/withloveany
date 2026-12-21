import "server-only";
import { defaultSiteSettings, type SiteSettings } from "@/config/site";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { toSiteSettings } from "@/lib/site-settings";

// The site settings as /studio/settings edits them. Unlike getSiteSettings(),
// which serves the public site, not cached: the form starts from the row as
// it is in the database, or from the defaults while there is none.
export async function getStudioSiteSettings(): Promise<SiteSettings> {
  await requireRole("admin", "/studio/settings");
  const [row] = await db.select().from(siteSettings).limit(1);
  return row ? toSiteSettings(row) : defaultSiteSettings;
}
