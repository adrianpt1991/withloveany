import { describe, expect, it } from "vitest";
import { moveKey, parseTaxonomyParams, taxonomyHref, termDisplayName } from "./taxonomy-list";

describe("parseTaxonomyParams", () => {
  it("shows the rooms by default", () => {
    expect(parseTaxonomyParams({})).toEqual({ kind: "rooms" });
  });

  it("reads the tab", () => {
    expect(parseTaxonomyParams({ tab: "tags" })).toEqual({ kind: "tags" });
  });

  it.each([{ tab: "seasons" }, { tab: "Tags" }, { tab: ["tags", "rooms"] }])(
    "shows the rooms for the tab $tab",
    (searchParams) => {
      expect(parseTaxonomyParams(searchParams)).toEqual({ kind: "rooms" });
    },
  );

  it("opens a term to edit it", () => {
    expect(parseTaxonomyParams({ tab: "categories", edit: "tablescapes" })).toEqual({
      kind: "categories",
      panel: { mode: "edit", key: "tablescapes" },
    });
  });

  it("opens the panel to create a term", () => {
    expect(parseTaxonomyParams({ new: "1" })).toEqual({ kind: "rooms", panel: { mode: "new" } });
  });

  it("prefers the term to edit when the URL asks for both", () => {
    expect(parseTaxonomyParams({ edit: "kitchen", new: "1" }).panel).toEqual({
      mode: "edit",
      key: "kitchen",
    });
  });

  it.each([{ edit: "Kitchen" }, { edit: "" }, { edit: ["a", "b"] }, { new: "yes" }])(
    "opens nothing for $edit$new",
    (searchParams) => {
      expect(parseTaxonomyParams(searchParams).panel).toBeUndefined();
    },
  );
});

describe("taxonomyHref", () => {
  it("leaves the default tab out", () => {
    expect(taxonomyHref({})).toBe("/studio/taxonomy");
    expect(taxonomyHref({ kind: "rooms" })).toBe("/studio/taxonomy");
  });

  it("builds the URL of a tab and its panel", () => {
    expect(taxonomyHref({ kind: "tags", panel: { mode: "new" } })).toBe(
      "/studio/taxonomy?tab=tags&new=1",
    );
    expect(taxonomyHref({ kind: "categories", panel: { mode: "edit", key: "tablescapes" } })).toBe(
      "/studio/taxonomy?tab=categories&edit=tablescapes",
    );
  });

  it("reads back as the same page", () => {
    const params = { kind: "tags", panel: { mode: "edit", key: "candles" } } as const;
    const url = new URL(taxonomyHref(params), "http://localhost");
    expect(parseTaxonomyParams(Object.fromEntries(url.searchParams))).toEqual(params);
  });
});

describe("moveKey", () => {
  const KEYS = ["living-room", "kitchen", "dining"];

  it("moves a key up", () => {
    expect(moveKey(KEYS, "kitchen", "up")).toEqual(["kitchen", "living-room", "dining"]);
  });

  it("moves a key down", () => {
    expect(moveKey(KEYS, "kitchen", "down")).toEqual(["living-room", "dining", "kitchen"]);
  });

  it("leaves the list alone", () => {
    moveKey(KEYS, "kitchen", "up");
    expect(KEYS).toEqual(["living-room", "kitchen", "dining"]);
  });

  it("cannot move the first key up or the last one down", () => {
    expect(moveKey(KEYS, "living-room", "up")).toBeNull();
    expect(moveKey(KEYS, "dining", "down")).toBeNull();
  });

  it("cannot move a key that is not in the list", () => {
    expect(moveKey(KEYS, "bedroom", "up")).toBeNull();
  });
});

describe("termDisplayName", () => {
  const KITCHEN = {
    key: "kitchen",
    translations: {
      en: { name: "Kitchen", slug: "kitchen" },
      es: { name: "Cocina", slug: "cocina" },
    },
  };

  it("uses the studio's language", () => {
    expect(termDisplayName(KITCHEN, "es")).toEqual({ name: "Cocina", locale: "es" });
  });

  it("falls back to English", () => {
    const tag = { key: "candles", translations: { en: { name: "Candles", slug: "candles" } } };
    expect(termDisplayName(tag, "es")).toEqual({ name: "Candles", locale: "en" });
  });

  it("falls back to the key", () => {
    expect(termDisplayName({ key: "candles", translations: {} }, "es")).toEqual({
      name: "candles",
      locale: null,
    });
  });
});
