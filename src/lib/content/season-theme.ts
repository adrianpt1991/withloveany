import {
  defaultSeasonThemes,
  type Season,
  SEASONS,
  type SeasonTheme,
  type SeasonThemes,
} from "@/config/site";
import { hexColorSchema } from "@/lib/validation/season-theme";

// The seasons' colors, from the database's rows to the CSS of every page.
// Pure functions; getSeasonThemes (src/lib/season-themes.ts) reads the rows.

// A row of season_themes.
export type SeasonThemeRow = { season: Season } & SeasonTheme;

// The four seasons, each with its saved colors or, without a row, the
// defaults in the code.
export function toSeasonThemes(rows: SeasonThemeRow[]): SeasonThemes {
  const themes = { ...defaultSeasonThemes };
  for (const { season, accent, accentSoft } of rows) {
    themes[season] = {
      accent: safeColor(accent, season, "accent"),
      accentSoft: safeColor(accentSoft, season, "accentSoft"),
    };
  }
  return themes;
}

// The saved color, or the default if it is not one. The studio only saves
// valid colors, but a row can also be edited by hand in the database, and what
// comes out of here goes into CSS as it is.
function safeColor(value: string, season: Season, name: keyof SeasonTheme): string {
  const color = hexColorSchema.safeParse(value);
  if (color.success) {
    return color.data;
  }
  // Without the value: it may be anything.
  console.warn(`The saved ${name} color of ${season} is not #rrggbb: using the default.`);
  return defaultSeasonThemes[season][name];
}

// One CSS rule per season. An element with data-season, and everything inside
// it, takes that season's colors:
//
//   [data-season="winter"]{--season-accent:#2f4a3a;--season-accent-soft:#b8955a}
//
// globals.css turns the variables into the classes text-accent and the like.
// Only for the themes toSeasonThemes returns, whose colors are checked.
export function seasonThemesCss(themes: SeasonThemes): string {
  return SEASONS.map((season) => {
    const { accent, accentSoft } = themes[season];
    return `[data-season="${season}"]{--season-accent:${accent};--season-accent-soft:${accentSoft}}`;
  }).join("");
}
