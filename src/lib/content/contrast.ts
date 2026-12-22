// How well a color reads as text, by the WCAG formula. Pure functions, used
// by the season colors form in the browser and by its Server Action.

// The site's two light backgrounds, where the season's accent is text. The
// same values as --color-ivory and --color-linen in src/app/globals.css,
// which code cannot read: contrast.test.ts checks that they match.
export const IVORY = "#f8f4ee";
export const LINEN = "#ede5da";

// What WCAG AA asks of small text.
const MIN_TEXT_CONTRAST = 4.5;

// How light a #rrggbb color looks, from 0 (black) to 1 (white). Each channel
// is first undone from the curve screens apply to it, and green counts the
// most, because the eye is most sensitive to it.
// https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
function luminance(color: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// The contrast between two #rrggbb colors, in any order: from 1 (the same
// color) to 21 (black and white).
export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

// Whether a season's accent can be read as small text everywhere the site
// writes with it: on ivory and on linen (docs/design/README.md). Linen is the
// darker of the two, so today it decides, but both are checked: the rule does
// not depend on which one is darker.
//
// The ratio is not rounded: 4.49 is not enough.
export function isReadableAccent(color: string): boolean {
  return [IVORY, LINEN].every(
    (background) => contrastRatio(color, background) >= MIN_TEXT_CONTRAST,
  );
}
