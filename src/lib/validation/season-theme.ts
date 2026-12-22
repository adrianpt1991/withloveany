import * as z from "zod";
import { SEASONS, type SeasonTheme } from "@/config/site";
import { isReadableAccent } from "@/lib/content/contrast";
import { toValidationError, type ValidationError } from "./errors";

// The seasons' colors: how a color is checked, both when it is saved and when
// it is read (src/lib/content/season-theme.ts), and the form that edits them
// in /studio/settings with its Server Actions.

// A season's color: "#" and six hexadecimal digits, in lowercase once parsed.
//
// The only format allowed, on purpose. The colors are written inside a
// <style> tag (src/components/layout/season-styles.tsx), and any other text
// could close the rule and add its own: "red} body{display:none". Six digits
// have no room for that. Names ("red"), short forms ("#abc") and transparency
// ("#aabbcc80") are valid CSS, but not here.
export const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "colorInvalid")
  .toLowerCase();

// The two colors as the form edits them. The form checks each one with these
// schemas while it is typed, and the action again with the same ones: what
// the form accepts, the action accepts.
//
// The accent is the color of small text, so it must also be easy to read.
// pipe: the contrast is only computed once the text is a color. The soft
// color is never used with text, so any color will do.
export const seasonColorSchemas = {
  accent: hexColorSchema.pipe(z.string().refine(isReadableAccent, "colorTooLight")),
  accentSoft: hexColorSchema,
} satisfies Record<keyof SeasonTheme, z.ZodType<string, string>>;

export const seasonSchema = z.enum(SEASONS, "invalidOption");

export const seasonColorsSchema = z.object({
  season: seasonSchema,
  ...seasonColorSchemas,
});

// What the form sends. The season is a hidden field.
export type SeasonColorsValues = { season: string } & SeasonTheme;

export function readSeasonColorsForm(formData: FormData): SeasonColorsValues {
  const text = (name: keyof SeasonColorsValues) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  return {
    season: text("season"),
    accent: text("accent"),
    accentSoft: text("accentSoft"),
  };
}

// What is wrong with a color as it is typed, or undefined if nothing is.
export function seasonColorError(
  name: keyof SeasonTheme,
  value: string,
): ValidationError | undefined {
  const color = seasonColorSchemas[name].safeParse(value);
  return color.success ? undefined : toValidationError(color.error.issues[0].message);
}
