import { describe, expect, it } from "vitest";
import { SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, slugSchema } from "@/lib/validation/slug";
import { slugify } from "./slugify";

describe("slugify", () => {
  describe("Spanish titles", () => {
    it.each([
      ["Decoración de otoño", "decoracion-de-otono"],
      ["Un rincón a la luz de las velas", "un-rincon-a-la-luz-de-las-velas"],
      ["¿Qué pongo en la mesa? ¡Peras!", "que-pongo-en-la-mesa-peras"],
      ["Año nuevo", "ano-nuevo"],
      ["Pingüinos de cerámica", "pinguinos-de-ceramica"],
      ["CÓMO DECORAR EL SALÓN", "como-decorar-el-salon"],
    ])("%s → %s", (title, slug) => {
      expect(slugify(title)).toBe(slug);
    });
  });

  describe("English titles", () => {
    it.each([
      ["Autumn Living Room: 5 Ideas", "autumn-living-room-5-ideas"],
      ["Any's cozy kitchen", "anys-cozy-kitchen"],
      ["Any’s cozy kitchen", "anys-cozy-kitchen"],
      ["Pears & Linen", "pears-linen"],
      [
        "Dried hydrangeas — the easiest autumn flowers",
        "dried-hydrangeas-the-easiest-autumn-flowers",
      ],
      ["A café-style corner", "a-cafe-style-corner"],
    ])("%s → %s", (title, slug) => {
      expect(slugify(title)).toBe(slug);
    });
  });

  it("joins repeated spaces, hyphens and symbols into one hyphen", () => {
    expect(slugify("Warm   --  and  __ cozy")).toBe("warm-and-cozy");
  });

  it("drops hyphens and spaces at either end", () => {
    expect(slugify("  - Slow evenings! - ")).toBe("slow-evenings");
  });

  it("keeps digits", () => {
    expect(slugify("10 ideas para 2026")).toBe("10-ideas-para-2026");
  });

  it("leaves a slug as it is", () => {
    expect(slugify("autumn-table-2026")).toBe("autumn-table-2026");
  });

  it.each(["", "   ", "🍂", "¿¡!?", "———"])("gives nothing for %j", (title) => {
    expect(slugify(title)).toBe("");
  });

  it("cuts a long title at a hyphen, without splitting a word", () => {
    const title = "Seasonal decorating ideas for every corner of a small home ".repeat(4);
    const slug = slugify(title);

    expect(slug.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH);
    expect(slug).not.toMatch(/-$/);
    expect(slug).toBe(
      "seasonal-decorating-ideas-for-every-corner-of-a-small-home-seasonal-decorating",
    );
  });

  it("keeps whole words when a hyphen falls right after the limit", () => {
    // 80 characters, then a hyphen, then more.
    const title = `${"a".repeat(39)} ${"b".repeat(40)} more`;
    expect(slugify(title)).toBe(`${"a".repeat(39)}-${"b".repeat(40)}`);
  });

  it("cuts a single word longer than the limit at the limit", () => {
    expect(slugify("a".repeat(200))).toBe("a".repeat(SLUG_MAX_LENGTH));
  });

  it.each([
    "Decoración de otoño",
    "Autumn Living Room: 5 Ideas",
    "¿Qué pongo en la mesa? ¡Peras!",
    "  - Slow evenings! - ",
    "Seasonal decorating ideas for every corner of a small home ".repeat(4),
    "a".repeat(200),
  ])("gives a slug that slugSchema accepts, from %j", (title) => {
    const slug = slugify(title);
    expect(slug.length).toBeGreaterThanOrEqual(SLUG_MIN_LENGTH);
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });
});
