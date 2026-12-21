"use server";

import "server-only";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import {
  readSiteSettingsForm,
  type SiteSettingsErrors,
  siteSettingsErrors,
  siteSettingsSchema,
  type SiteSettingsValues,
} from "@/lib/validation/site-settings";
import { revalidateSiteSettings } from "./revalidate";

export type SaveSiteSettingsState = {
  // What the form sent. After an action, React resets the form's fields to
  // their default values, and the form takes these as its defaults: a
  // rejected value stays on screen, to be fixed.
  values: SiteSettingsValues;
  // Next to each field.
  fieldErrors?: SiteSettingsErrors;
  // For the whole form: a key of Studio.siteSettings.errors.
  error?: "saveFailed";
  // Shows the "Ajustes guardados" toast.
  saved?: boolean;
} | null;

// Saves the site settings, all of them at once. Admins only: the season and
// the links change every page of the site.
export async function saveSiteSettings(
  _previousState: SaveSiteSettingsState,
  formData: FormData,
): Promise<SaveSiteSettingsState> {
  await requireRole("admin", "/studio/settings");

  const values = readSiteSettingsForm(formData);
  const input = siteSettingsSchema.safeParse(values);
  if (!input.success) {
    return { values, fieldErrors: siteSettingsErrors(input.error) };
  }

  const settings = input.data;
  const row = {
    activeSeason: settings.activeSeason,
    activeSeasonYear: settings.activeSeasonYear,
    youtubeUrl: settings.social.youtube,
    instagramUrl: settings.social.instagram,
    pinterestUrl: settings.social.pinterest,
    featuredVideoId: settings.featuredVideoId,
    spanishPublished: settings.spanishPublished,
  };

  try {
    // The one row (id 1, see the table): created the first time, replaced
    // after that. A single statement, so two saves at once cannot both
    // create it: the second one updates it.
    await db
      .insert(siteSettings)
      .values({ id: 1, ...row })
      .onConflictDoUpdate({ target: siteSettings.id, set: row });
  } catch (error) {
    console.error("Could not save the site settings:", error);
    return { values, error: "saveFailed" };
  }

  revalidateSiteSettings();

  return { values, saved: true };
}
