import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultSeasonThemes, SEASONS } from "@/config/site";
import { hexColorSchema } from "@/lib/validation/season-theme";
import { type SeasonThemeRow, seasonThemesCss, toSeasonThemes } from "./season-theme";

// Texts that would do harm, or break the page, inside a <style>.
const NOT_COLORS = [
  "red} body{display:none",
  "#7a2232;background:url(https://example.com/x)",
  "</style><script>alert(1)</script>",
  "url(https://example.com/x)",
  "var(--color-brass)",
  "#7a2232\n",
  " #7a2232",
  "7a2232",
  "#abc",
  "#7a223280",
  "#7a223g",
  "red",
  "",
];

describe("hexColorSchema", () => {
  it("takes #rrggbb, and writes it in lowercase", () => {
    expect(hexColorSchema.parse("#7a2232")).toBe("#7a2232");
    expect(hexColorSchema.parse("#7A2232")).toBe("#7a2232");
  });

  it.each(NOT_COLORS)("refuses %j", (value) => {
    expect(hexColorSchema.safeParse(value).success).toBe(false);
  });

  it("accepts every default color as it is written", () => {
    for (const { accent, accentSoft } of Object.values(defaultSeasonThemes)) {
      expect(hexColorSchema.parse(accent)).toBe(accent);
      expect(hexColorSchema.parse(accentSoft)).toBe(accentSoft);
    }
  });
});

describe("toSeasonThemes", () => {
  const warn = vi.fn<(message: string) => void>();

  beforeEach(() => {
    warn.mockClear();
    vi.spyOn(console, "warn").mockImplementation(warn);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses the defaults while there are no rows", () => {
    expect(toSeasonThemes([])).toEqual(defaultSeasonThemes);
  });

  it("replaces only the seasons that have a row", () => {
    const row: SeasonThemeRow = { season: "winter", accent: "#1F3B4D", accentSoft: "#c0a062" };

    expect(toSeasonThemes([row])).toEqual({
      ...defaultSeasonThemes,
      winter: { accent: "#1f3b4d", accentSoft: "#c0a062" },
    });
    expect(warn).not.toHaveBeenCalled();
  });

  it.each(NOT_COLORS)("uses the default instead of a saved %j", (value) => {
    const themes = toSeasonThemes([{ season: "summer", accent: value, accentSoft: "#c0a062" }]);

    // Only for the color that is wrong.
    expect(themes.summer).toEqual({
      accent: defaultSeasonThemes.summer.accent,
      accentSoft: "#c0a062",
    });
  });

  it("logs which color is wrong, without its value", () => {
    toSeasonThemes([{ season: "summer", accent: "#4b687e", accentSoft: "red} body{" }]);

    expect(warn).toHaveBeenCalledExactlyOnceWith(
      "The saved accentSoft color of summer is not #rrggbb: using the default.",
    );
  });

  it("leaves the defaults untouched", () => {
    const before = structuredClone(defaultSeasonThemes);
    toSeasonThemes([{ season: "autumn", accent: "#111111", accentSoft: "#222222" }]);
    expect(defaultSeasonThemes).toEqual(before);
  });
});

describe("seasonThemesCss", () => {
  it("writes one rule per season", () => {
    const css = seasonThemesCss(defaultSeasonThemes);

    expect(css.match(/\[data-season=/g)).toHaveLength(SEASONS.length);
    expect(css).toContain(
      '[data-season="winter"]{--season-accent:#2f4a3a;--season-accent-soft:#b8955a}',
    );
  });

  it("holds nothing but the rules, whatever the database has", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const rows = NOT_COLORS.map((value): SeasonThemeRow => ({
      season: "spring",
      accent: value,
      accentSoft: value,
    }));

    expect(seasonThemesCss(toSeasonThemes(rows))).toBe(seasonThemesCss(defaultSeasonThemes));
  });
});
