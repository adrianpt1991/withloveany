import { describe, expect, it } from "vitest";
import * as z from "zod";
import { VALIDATION_ERRORS } from "./errors";
import {
  type ImageAlt,
  imageAltErrors,
  focalPointSchema,
  imageAltSchema,
  imageIdSchema,
  MAX_IMAGE_ID,
  uploadedUrlSchema,
  uploadPathnameSchema,
} from "./media";

describe("uploadPathnameSchema", () => {
  it.each(["media/autumn-table.webp", "media/img-2041.jpg", "media/x.png"])(
    "accepts %j",
    (pathname) => {
      expect(uploadPathnameSchema.safeParse(pathname).success).toBe(true);
    },
  );

  it.each([
    "autumn-table.webp",
    "private/autumn-table.webp",
    "media/sub/autumn-table.webp",
    "media/../autumn-table.webp",
    "media/Autumn-Table.webp",
    "media/autumn table.webp",
    "media/-autumn.webp",
    "media/autumn.gif",
    "media/autumn.webp.html",
    `media/${"a".repeat(100)}.webp`,
  ])("rejects %j", (pathname) => {
    expect(uploadPathnameSchema.safeParse(pathname).success).toBe(false);
  });
});

describe("imageAltSchema", () => {
  // The first error of a field, the one the studio shows next to it. Every
  // code must have a translation, so it has to be one of VALIDATION_ERRORS.
  function fieldError(input: object, field: keyof ImageAlt) {
    const result = imageAltSchema.safeParse(input);
    const code = result.error && z.flattenError(result.error).fieldErrors[field]?.[0];
    expect(VALIDATION_ERRORS).toContain(code);
    return code;
  }

  it("trims both texts", () => {
    expect(imageAltSchema.parse({ altEn: "  A vase  ", altEs: " Un jarrón " })).toEqual({
      altEn: "A vase",
      altEs: "Un jarrón",
    });
  });

  it("turns an empty or missing Spanish text into null", () => {
    expect(imageAltSchema.parse({ altEn: "A vase", altEs: "   " }).altEs).toBeNull();
    expect(imageAltSchema.parse({ altEn: "A vase" }).altEs).toBeNull();
  });

  it("requires the English text", () => {
    expect(fieldError({ altEn: "", altEs: "Un jarrón" }, "altEn")).toBe("altRequired");
    expect(fieldError({ altEn: "   " }, "altEn")).toBe("altRequired");
    expect(fieldError({ altEs: "Un jarrón" }, "altEn")).toBe("altRequired");
  });

  it("accepts 200 characters and rejects 201, in either language", () => {
    expect(
      imageAltSchema.safeParse({ altEn: "a".repeat(200), altEs: "b".repeat(200) }).success,
    ).toBe(true);
    expect(fieldError({ altEn: "a".repeat(201) }, "altEn")).toBe("altTooLong");
    expect(fieldError({ altEn: "A vase", altEs: "b".repeat(201) }, "altEs")).toBe("altTooLong");
  });
});

describe("imageAltErrors", () => {
  it("gives the first error of each field, as a code", () => {
    const result = imageAltSchema.safeParse({ altEn: "", altEs: "b".repeat(201) });
    expect(result.error && imageAltErrors(result.error)).toEqual({
      altEn: "altRequired",
      altEs: "altTooLong",
    });
  });

  it("leaves out a field without errors", () => {
    const result = imageAltSchema.safeParse({ altEn: "", altEs: "Un jarrón" });
    expect(result.error && imageAltErrors(result.error)).toEqual({
      altEn: "altRequired",
      altEs: undefined,
    });
  });
});

describe("uploadedUrlSchema", () => {
  it("reads the URL and drops the other fields", () => {
    expect(uploadedUrlSchema.parse({ url: "https://example.com/a.webp", altEn: "A" })).toEqual({
      url: "https://example.com/a.webp",
    });
  });

  it.each([{}, { url: 42 }, null, "https://example.com/a.webp", { url: "x".repeat(501) }])(
    "rejects %j",
    (input) => {
      expect(uploadedUrlSchema.safeParse(input).success).toBe(false);
    },
  );
});

describe("imageIdSchema", () => {
  it.each([
    { input: 12, id: 12 },
    { input: "12", id: 12 },
    { input: 1, id: 1 },
    { input: MAX_IMAGE_ID, id: MAX_IMAGE_ID },
  ])("reads $input", ({ input, id }) => {
    expect(imageIdSchema.parse(input)).toBe(id);
  });

  it.each([0, -1, 1.5, MAX_IMAGE_ID + 1, "", "abc", null, undefined, {}])("rejects %j", (input) => {
    expect(imageIdSchema.safeParse(input).success).toBe(false);
  });
});

describe("focalPointSchema", () => {
  it.each([
    { focalX: 0, focalY: 100 },
    { focalX: 50, focalY: 50 },
    { focalX: 100, focalY: 0 },
  ])("accepts $focalX/$focalY", (point) => {
    expect(focalPointSchema.parse({ imageId: 12, ...point })).toEqual({ imageId: 12, ...point });
  });

  it.each([
    { problem: "a negative percentage", focalX: -1, focalY: 50 },
    { problem: "more than 100", focalX: 50, focalY: 101 },
    { problem: "decimals", focalX: 1.5, focalY: 50 },
    { problem: "text, even a number", focalX: "50", focalY: 50 },
    { problem: "null", focalX: null, focalY: 50 },
    { problem: "a missing value", focalX: 50, focalY: undefined },
  ])("rejects $problem", ({ focalX, focalY }) => {
    expect(focalPointSchema.safeParse({ imageId: 12, focalX, focalY }).success).toBe(false);
  });

  it("rejects an image id of 0", () => {
    expect(focalPointSchema.safeParse({ imageId: 0, focalX: 50, focalY: 50 }).success).toBe(false);
  });
});
