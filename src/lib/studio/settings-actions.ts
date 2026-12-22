"use server";

import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { seasonThemes, siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import {
  readSeasonColorsForm,
  seasonColorsSchema,
  type SeasonColorsValues,
  seasonSchema,
} from "@/lib/validation/season-theme";
import {
  readSiteSettingsForm,
  type SiteSettingsErrors,
  siteSettingsErrors,
  siteSettingsSchema,
  type SiteSettingsValues,
} from "@/lib/validation/site-settings";
import { revalidateSeasonThemes, revalidateSiteSettings } from "./revalidate";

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

export type SaveSeasonColorsState = {
  // What the form sent, for the same reason as in SaveSiteSettingsState.
  values: SeasonColorsValues;
  // A key of Studio.siteSettings.colors.errors. "invalid" only for a request
  // that skipped the form: the form checks the colors with the same schema
  // and shows what is wrong with each.
  error?: "invalid" | "saveFailed";
  // Shows the "Colores guardados: Otoño" toast.
  saved?: boolean;
} | null;

// Saves the two colors of one season. Admins only, like the rest of the
// settings: the active season's colors change every page of the site.
//
// The schema is what keeps the site safe and readable: only #rrggbb, because
// the colors end up inside a <style>, and only an accent that reads well as
// text. The form checks the same, but a request can be sent without it.
export async function saveSeasonColors(
  _previousState: SaveSeasonColorsState,
  formData: FormData,
): Promise<SaveSeasonColorsState> {
  await requireRole("admin", "/studio/settings");

  const values = readSeasonColorsForm(formData);
  const input = seasonColorsSchema.safeParse(values);
  if (!input.success) {
    return { values, error: "invalid" };
  }

  const { season, ...colors } = input.data;

  try {
    // One row per season: created the first time, replaced after that.
    await db
      .insert(seasonThemes)
      .values({ season, ...colors })
      .onConflictDoUpdate({ target: seasonThemes.season, set: colors });
  } catch (error) {
    console.error(`Could not save the colors of ${season}:`, error);
    return { values, error: "saveFailed" };
  }

  revalidateSeasonThemes();

  return { values: input.data, saved: true };
}

export type RestoreSeasonColorsState = {
  // A key of Studio.siteSettings.colors.restore.errors.
  error?: "restoreFailed";
  restored?: boolean;
} | null;

// Gives a season its original colors back, by deleting its row: the site
// then uses the ones in the code (defaultSeasonThemes). Admins only.
// Restoring a season without a row changes nothing, and is not an error.
export async function restoreSeasonColors(
  _previousState: RestoreSeasonColorsState,
  formData: FormData,
): Promise<RestoreSeasonColorsState> {
  await requireRole("admin", "/studio/settings");

  const season = seasonSchema.safeParse(formData.get("season"));
  if (!season.success) {
    return { error: "restoreFailed" };
  }

  try {
    await db.delete(seasonThemes).where(eq(seasonThemes.season, season.data));
  } catch (error) {
    console.error(`Could not restore the colors of ${season.data}:`, error);
    return { error: "restoreFailed" };
  }

  revalidateSeasonThemes();

  return { restored: true };
}
