import { describe, expect, it } from "vitest";
import { defaultSeasonThemes, SEASONS } from "@/config/site";
import { readSeasonColorsForm, seasonColorError, seasonColorsSchema } from "./season-theme";

// hexColorSchema has its tests in src/lib/content/season-theme.test.ts.

const VALID = { season: "autumn", accent: "#7a2232", accentSoft: "#b5694a" };

describe("seasonColorsSchema", () => {
  it.each(SEASONS)("accepts the default colors of %s", (season) => {
    const values = { season, ...defaultSeasonThemes[season] };
    expect(seasonColorsSchema.parse(values)).toEqual(values);
  });

  it("writes the colors in lowercase", () => {
    expect(
      seasonColorsSchema.parse({ ...VALID, accent: "#7A2232", accentSoft: "#B5694A" }),
    ).toEqual(VALID);
  });

  it("refuses a season that does not exist", () => {
    const result = seasonColorsSchema.safeParse({ ...VALID, season: "monsoon" });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual(["invalidOption"]);
  });

  it("refuses an accent that is too light, but not a light soft color", () => {
    const result = seasonColorsSchema.safeParse({
      ...VALID,
      accent: "#d9b98a",
      accentSoft: "#d9b98a",
    });
    expect(result.error?.issues.map(({ path, message }) => [path[0], message])).toEqual([
      ["accent", "colorTooLight"],
    ]);
  });

  it("refuses anything that is not #rrggbb, in either color", () => {
    const css = "red} body{display:none";
    const result = seasonColorsSchema.safeParse({ ...VALID, accent: css, accentSoft: css });
    // One error each: the contrast of something that is not a color is not
    // computed.
    expect(result.error?.issues.map(({ path, message }) => [path[0], message])).toEqual([
      ["accent", "colorInvalid"],
      ["accentSoft", "colorInvalid"],
    ]);
  });
});

describe("seasonColorError", () => {
  it("says what is wrong with a color, or nothing", () => {
    expect(seasonColorError("accent", "#7A2232")).toBeUndefined();
    expect(seasonColorError("accent", "#7a22")).toBe("colorInvalid");
    expect(seasonColorError("accent", "#b8955a")).toBe("colorTooLight");
    expect(seasonColorError("accentSoft", "#b8955a")).toBeUndefined();
    expect(seasonColorError("accentSoft", "")).toBe("colorInvalid");
  });
});

describe("readSeasonColorsForm", () => {
  it("reads the three fields, and turns a missing one or a file into an empty text", () => {
    const formData = new FormData();
    formData.set("season", "winter");
    formData.set("accent", "#2f4a3a");
    expect(readSeasonColorsForm(formData)).toEqual({
      season: "winter",
      accent: "#2f4a3a",
      accentSoft: "",
    });

    formData.set("accent", new File([], "x.txt"));
    expect(readSeasonColorsForm(formData).accent).toBe("");
  });
});
