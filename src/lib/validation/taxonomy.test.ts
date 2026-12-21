import { describe, expect, it } from "vitest";
import { VALIDATION_ERRORS } from "./errors";
import {
  isOrderedKind,
  lockedSlugErrors,
  moveTermSchema,
  newTermSchema,
  readTermForm,
  requiresAllLocales,
  type TermFormFields,
  termErrors,
  termRefSchema,
  termSchema,
} from "./taxonomy";

// A room's form as the browser sends it, with both languages and a photo.
const ROOM: TermFormFields = {
  kind: "rooms",
  key: "reading-nook",
  nameEn: "Reading nook",
  slugEn: "reading-nook",
  nameEs: "Rincón de lectura",
  slugEs: "rincon-de-lectura",
  coverMediaId: "12",
};

// The errors the studio shows next to each field. Every code must have a
// translation, so it has to be one of VALIDATION_ERRORS.
function errorsOf(input: TermFormFields, schema = newTermSchema) {
  const result = schema.safeParse(input);
  if (result.success) {
    throw new Error("Expected the form to be rejected");
  }
  const errors = termErrors(result.error);
  for (const code of Object.values(errors)) {
    expect(VALIDATION_ERRORS).toContain(code);
  }
  return errors;
}

describe("readTermForm", () => {
  it("reads the fields the form sends", () => {
    const formData = new FormData();
    for (const [name, value] of Object.entries(ROOM)) {
      formData.set(name, value);
    }
    expect(readTermForm(formData)).toEqual(ROOM);
  });

  it("reads a missing field, or a file, as empty", () => {
    const formData = new FormData();
    formData.set("nameEn", new File(["x"], "name.txt"));
    expect(readTermForm(formData)).toEqual({
      kind: "",
      key: "",
      nameEn: "",
      slugEn: "",
      nameEs: "",
      slugEs: "",
      coverMediaId: "",
    });
  });
});

describe("newTermSchema", () => {
  it("turns a room's form into a term ready to save", () => {
    expect(newTermSchema.parse(ROOM)).toEqual({
      kind: "rooms",
      key: "reading-nook",
      translations: {
        en: { name: "Reading nook", slug: "reading-nook" },
        es: { name: "Rincón de lectura", slug: "rincon-de-lectura" },
      },
      coverMediaId: 12,
    });
  });

  it("drops the spaces around the names", () => {
    const term = newTermSchema.parse({ ...ROOM, nameEn: "  Reading nook ", nameEs: " Rincón " });
    expect(term.translations.en.name).toBe("Reading nook");
    expect(term.translations.es?.name).toBe("Rincón");
  });

  it("reads an empty photo as none", () => {
    expect(newTermSchema.parse({ ...ROOM, coverMediaId: "" }).coverMediaId).toBeNull();
  });

  it("asks for the English name", () => {
    expect(errorsOf({ ...ROOM, nameEn: "   " }).nameEn).toBe("nameRequired");
  });

  it("refuses a name past the limit", () => {
    expect(errorsOf({ ...ROOM, nameEn: "a".repeat(61) }).nameEn).toBe("nameTooLong");
    expect(errorsOf({ ...ROOM, nameEs: "a".repeat(61) }).nameEs).toBe("nameTooLong");
  });

  it.each([
    { slug: "Reading nook", error: "slugFormat" },
    { slug: "rn", error: "slugTooShort" },
    { slug: "a".repeat(81), error: "slugTooLong" },
  ])("checks the English slug $slug like an article's", ({ slug, error }) => {
    expect(errorsOf({ ...ROOM, slugEn: slug }).slugEn).toBe(error);
  });

  it("checks the Spanish slug like an article's", () => {
    expect(errorsOf({ ...ROOM, slugEs: "rincón" }).slugEs).toBe("slugFormat");
  });

  it("checks a new key like a slug", () => {
    expect(errorsOf({ ...ROOM, key: "Reading Nook" }).key).toBe("slugFormat");
    expect(errorsOf({ ...ROOM, key: "" }).key).toBe("slugTooShort");
  });

  it.each(["rooms", "categories"])("asks for the Spanish name of %s", (kind) => {
    const errors = errorsOf({ ...ROOM, kind, nameEs: "", slugEs: "", coverMediaId: "" });
    expect(errors).toEqual({ nameEs: "nameRequired" });
  });

  it("lets a tag go without Spanish", () => {
    const tag = { ...ROOM, kind: "tags", nameEs: "", slugEs: "", coverMediaId: "" };
    expect(newTermSchema.parse(tag).translations).toEqual({
      en: { name: "Reading nook", slug: "reading-nook" },
    });
  });

  it("asks a tag for the Spanish name that goes with a Spanish slug", () => {
    const tag = { ...ROOM, kind: "tags", nameEs: "", coverMediaId: "" };
    expect(errorsOf(tag).nameEs).toBe("nameRequired");
  });

  it("asks a tag for the Spanish slug that goes with a Spanish name", () => {
    const tag = { ...ROOM, kind: "tags", slugEs: "", coverMediaId: "" };
    expect(errorsOf(tag).slugEs).toBe("slugTooShort");
  });

  it.each(["categories", "tags"])("refuses a photo for %s", (kind) => {
    expect(errorsOf({ ...ROOM, kind }).coverMediaId).toBe("invalidOption");
  });

  it.each(["0", "-1", "abc", "1.5"])("refuses the photo %j", (coverMediaId) => {
    expect(errorsOf({ ...ROOM, coverMediaId }).coverMediaId).toBe("invalidOption");
  });

  it("refuses a kind that is not edited, with no field to show it next to", () => {
    // Seasons are fixed in the code.
    expect(newTermSchema.safeParse({ ...ROOM, kind: "seasons" }).success).toBe(false);
    expect(termErrors(newTermSchema.safeParse({ ...ROOM, kind: "seasons" }).error!)).toEqual({});
  });
});

describe("termSchema", () => {
  it("names an existing term by its key", () => {
    expect(termSchema.parse(ROOM).key).toBe("reading-nook");
  });

  it("refuses a malformed key with the generic code: the form cannot send one", () => {
    expect(errorsOf({ ...ROOM, key: "Reading Nook" }, termSchema).key).toBe("invalidOption");
  });
});

describe("lockedSlugErrors", () => {
  const SAVED = {
    en: { name: "Kitchen", slug: "kitchen" },
    es: { name: "Cocina", slug: "cocina" },
  };

  it("lets the names change", () => {
    const next = { en: { name: "The kitchen", slug: "kitchen" }, es: SAVED.es };
    expect(lockedSlugErrors(SAVED, next)).toEqual({});
  });

  it("refuses a new slug for a language the term had", () => {
    const next = { en: { name: "Kitchen", slug: "kitchens" }, es: SAVED.es };
    expect(lockedSlugErrors(SAVED, next)).toEqual({ slugEn: "slugLocked" });
  });

  it("refuses to take a language away", () => {
    expect(lockedSlugErrors(SAVED, { en: SAVED.en })).toEqual({ slugEs: "slugLocked" });
  });

  it("lets a language the term did not have be added", () => {
    expect(lockedSlugErrors({ en: SAVED.en }, SAVED)).toEqual({});
  });
});

describe("termRefSchema", () => {
  it("names a term", () => {
    expect(termRefSchema.parse({ kind: "tags", key: "candles" })).toEqual({
      kind: "tags",
      key: "candles",
    });
  });

  it.each([
    { kind: "seasons", key: "autumn" },
    { kind: "tags", key: "Candles" },
    { kind: "tags", key: null },
  ])("refuses $kind $key", (input) => {
    expect(termRefSchema.safeParse(input).success).toBe(false);
  });
});

describe("moveTermSchema", () => {
  it("moves a room or a category up or down", () => {
    expect(moveTermSchema.parse({ kind: "rooms", key: "kitchen", direction: "up" })).toEqual({
      kind: "rooms",
      key: "kitchen",
      direction: "up",
    });
  });

  it("refuses to move a tag, which is listed alphabetically", () => {
    expect(
      moveTermSchema.safeParse({ kind: "tags", key: "candles", direction: "up" }).success,
    ).toBe(false);
  });

  it("refuses another direction", () => {
    expect(
      moveTermSchema.safeParse({ kind: "rooms", key: "kitchen", direction: "top" }).success,
    ).toBe(false);
  });
});

describe("kinds", () => {
  it("orders rooms and categories, not tags", () => {
    expect([isOrderedKind("rooms"), isOrderedKind("categories"), isOrderedKind("tags")]).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("asks rooms and categories for every language, not tags", () => {
    expect([
      requiresAllLocales("rooms"),
      requiresAllLocales("categories"),
      requiresAllLocales("tags"),
    ]).toEqual([true, true, false]);
  });
});
