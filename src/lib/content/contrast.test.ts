import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { defaultSeasonThemes, SEASONS } from "@/config/site";
import { contrastRatio, IVORY, isReadableAccent, LINEN } from "./contrast";

describe("contrastRatio", () => {
  it("is 21 between black and white, and 1 between equal colors", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#7a2232", "#7a2232")).toBe(1);
  });

  // Known values: #767676 is the lightest gray that passes on white.
  it("matches other WCAG calculators", () => {
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(contrastRatio("#ff0000", "#ffffff")).toBeCloseTo(4.0, 2);
  });

  it("does not depend on the order or on the case", () => {
    expect(contrastRatio("#7a2232", IVORY)).toBe(contrastRatio(IVORY, "#7a2232"));
    expect(contrastRatio("#7A2232", IVORY)).toBe(contrastRatio("#7a2232", IVORY));
  });
});

describe("the backgrounds", () => {
  const css = readFileSync("src/app/globals.css", "utf8");

  it.each([
    ["ivory", IVORY],
    ["linen", LINEN],
  ])("%s is the one in globals.css", (name, color) => {
    expect(css).toContain(`--color-${name}: ${color};`);
  });
});

describe("isReadableAccent", () => {
  it.each(SEASONS)("accepts the default accent of %s", (season) => {
    expect(isReadableAccent(defaultSeasonThemes[season].accent)).toBe(true);
  });

  it("refuses colors that are too light", () => {
    // Brass and terracotta, from the brand, and white.
    for (const color of ["#b8955a", "#b5694a", "#ffffff"]) {
      expect(isReadableAccent(color)).toBe(false);
    }
  });

  // Two grays one step apart, either side of 4.5:1 on linen.
  it("draws the line at 4.5:1 on linen, without rounding", () => {
    expect(contrastRatio("#676767", LINEN)).toBeGreaterThanOrEqual(4.5);
    expect(isReadableAccent("#676767")).toBe(true);

    expect(contrastRatio("#686868", LINEN)).toBeLessThan(4.5);
    expect(isReadableAccent("#686868")).toBe(false);
  });

  it("refuses a color that only passes on ivory", () => {
    expect(contrastRatio("#707070", IVORY)).toBeGreaterThanOrEqual(4.5);
    expect(isReadableAccent("#707070")).toBe(false);
  });
});
