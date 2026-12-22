import { seasonThemesCss } from "@/lib/content/season-theme";
import { getSeasonThemes } from "@/lib/season-themes";

// The colors of the four seasons, as CSS, for the <head> of a root layout.
//
// The rules travel in the HTML, before anything that uses them: the first
// paint already has the right colors, with no JavaScript. All four are there,
// not only the active season's, so data-season works on any element, such as
// the page of another season.
//
// React writes a <style>'s text as it is, except for "</style". It would not
// stop a value from adding rules: getSeasonThemes does, by letting through
// nothing but #rrggbb.
export async function SeasonStyles() {
  return <style>{seasonThemesCss(await getSeasonThemes())}</style>;
}
