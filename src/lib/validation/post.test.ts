import { describe, expect, it } from "vitest";
import * as z from "zod";
import { VALIDATION_ERRORS } from "./errors";
import {
  addTranslationSchema,
  cancelScheduleSchema,
  deleteDraftSchema,
  deleteTranslationSchema,
  postCoverSchema,
  postIdSchema,
  postSettingsSchema,
  type PostSettings,
  postTranslationSchema,
  publishPostSchema,
  readinessErrors,
  schedulePostSchema,
  SEO_DESCRIPTION_RECOMMENDED_LENGTH,
  SEO_TITLE_RECOMMENDED_LENGTH,
  translationErrors,
  unpublishPostSchema,
} from "./post";

const ID = "9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf";

describe("postIdSchema", () => {
  it("accepts a uuid", () => {
    expect(postIdSchema.safeParse(ID).success).toBe(true);
  });

  it("accepts a uuid in capitals, as Postgres does", () => {
    expect(postIdSchema.safeParse(ID.toUpperCase()).success).toBe(true);
  });

  it.each(["", "abc", `${ID}0`, ID.slice(1), ID.replaceAll("-", ""), `{${ID}}`, " " + ID])(
    "rejects %j",
    (value) => {
      expect(postIdSchema.safeParse(value).success).toBe(false);
    },
  );

  it.each([null, undefined, 42])("rejects %j, which is not text", (value) => {
    expect(postIdSchema.safeParse(value).success).toBe(false);
  });
});

describe("deleteDraftSchema", () => {
  it("reads the post's id", () => {
    expect(deleteDraftSchema.parse({ postId: ID })).toEqual({ postId: ID });
  });

  it("rejects a form without an id", () => {
    // What formData.get() returns for a missing field.
    expect(deleteDraftSchema.safeParse({ postId: null }).success).toBe(false);
  });

  it("drops fields it does not know", () => {
    expect(deleteDraftSchema.parse({ postId: ID, status: "published" })).toEqual({ postId: ID });
  });
});

describe("postSettingsSchema", () => {
  const SETTINGS = {
    season: "autumn",
    roomKeys: ["living-room", "dining"],
    categoryKey: "tablescapes",
    tagKeys: ["candles", "brass"],
  };

  // The first error of a field, the one the studio shows next to it. Every
  // code must have a translation, so it has to be one of VALIDATION_ERRORS.
  function fieldError(input: object, field: keyof PostSettings) {
    const result = postSettingsSchema.safeParse(input);
    const code = result.error && z.flattenError(result.error).fieldErrors[field]?.[0];
    expect(VALIDATION_ERRORS).toContain(code);
    return code;
  }

  it("accepts an article's settings", () => {
    expect(postSettingsSchema.parse(SETTINGS)).toEqual(SETTINGS);
  });

  it("accepts no season, for an article that fits all year", () => {
    expect(postSettingsSchema.parse({ ...SETTINGS, season: null }).season).toBeNull();
  });

  it("reads missing tags as none", () => {
    expect(postSettingsSchema.parse({ ...SETTINGS, tagKeys: undefined }).tagKeys).toEqual([]);
  });

  it("drops fields it does not know, so the form cannot change the status or the author", () => {
    expect(postSettingsSchema.parse({ ...SETTINGS, status: "published", authorId: ID })).toEqual(
      SETTINGS,
    );
  });

  it.each(["fall", "", "Autumn", undefined])("rejects the season %j", (season) => {
    expect(fieldError({ ...SETTINGS, season }, "season")).toBe("invalidOption");
  });

  it("asks for at least one room", () => {
    expect(fieldError({ ...SETTINGS, roomKeys: [] }, "roomKeys")).toBe("roomsRequired");
  });

  it.each([
    { problem: "a repeated room", roomKeys: ["kitchen", "kitchen"] },
    { problem: "a key in capitals", roomKeys: ["Kitchen"] },
    { problem: "a key with a space", roomKeys: ["living room"] },
    { problem: "a key that is not text", roomKeys: [42] },
    { problem: "text instead of a list", roomKeys: "kitchen" },
    { problem: "no list", roomKeys: null },
    { problem: "21 rooms", roomKeys: Array.from({ length: 21 }, (_, i) => `room-${i}`) },
  ])("rejects the rooms: $problem", ({ roomKeys }) => {
    expect(fieldError({ ...SETTINGS, roomKeys }, "roomKeys")).toBe("invalidOption");
  });

  it("asks for a category", () => {
    expect(fieldError({ ...SETTINGS, categoryKey: "" }, "categoryKey")).toBe("categoryRequired");
  });

  it.each(["Table scapes", "-tablescapes", "a".repeat(81), null, undefined])(
    "rejects the category %j",
    (categoryKey) => {
      expect(fieldError({ ...SETTINGS, categoryKey }, "categoryKey")).toBe("invalidOption");
    },
  );

  it.each([
    { problem: "a repeated tag", tagKeys: ["candles", "candles"] },
    { problem: "a key in capitals", tagKeys: ["Candles"] },
    { problem: "no list", tagKeys: null },
    { problem: "31 tags", tagKeys: Array.from({ length: 31 }, (_, i) => `tag-${i}`) },
  ])("rejects the tags: $problem", ({ tagKeys }) => {
    expect(fieldError({ ...SETTINGS, tagKeys }, "tagKeys")).toBe("invalidOption");
  });

  it("accepts the most rooms and tags allowed", () => {
    const roomKeys = Array.from({ length: 20 }, (_, i) => `room-${i}`);
    const tagKeys = Array.from({ length: 30 }, (_, i) => `tag-${i}`);
    expect(postSettingsSchema.parse({ ...SETTINGS, roomKeys, tagKeys })).toEqual({
      ...SETTINGS,
      roomKeys,
      tagKeys,
    });
  });
});

describe("postCoverSchema", () => {
  it("reads an image", () => {
    expect(postCoverSchema.parse({ postId: ID, mediaId: 12 })).toEqual({ postId: ID, mediaId: 12 });
  });

  it("reads null, which removes the cover", () => {
    expect(postCoverSchema.parse({ postId: ID, mediaId: null })).toEqual({
      postId: ID,
      mediaId: null,
    });
  });

  it.each([
    { problem: "no post", input: { mediaId: 12 } },
    { problem: "a post that is not a uuid", input: { postId: "abc", mediaId: 12 } },
    { problem: "no image", input: { postId: ID } },
    { problem: "an image id of 0", input: { postId: ID, mediaId: 0 } },
    { problem: "an image id with decimals", input: { postId: ID, mediaId: 1.5 } },
  ])("rejects $problem", ({ input }) => {
    expect(postCoverSchema.safeParse(input).success).toBe(false);
  });
});

describe("postTranslationSchema", () => {
  const TRANSLATION = {
    postId: ID,
    locale: "en",
    status: "published",
    updatedAt: new Date("2026-12-20T10:00:00.123Z"),
    title: "An autumn table",
    slug: "an-autumn-table",
    excerpt: "Pears, linen and candlelight.",
    content: {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Hello" }] }],
    },
    seoTitle: "An autumn table with pears and linen",
    seoDescription: "How to set a warm autumn table with pears, linen and candlelight.",
  };

  // The errors the editor shows next to each field.
  function errorsOf(input: object) {
    const result = postTranslationSchema.safeParse(input);
    expect(result.success).toBe(false);
    return result.error ? translationErrors(result.error) : {};
  }

  it("accepts a translation", () => {
    expect(postTranslationSchema.parse(TRANSLATION)).toEqual(TRANSLATION);
  });

  it("drops the spaces around the texts", () => {
    const parsed = postTranslationSchema.parse({
      ...TRANSLATION,
      title: "  An autumn table ",
      excerpt: " Pears. ",
      seoTitle: " Autumn table ",
      seoDescription: " Pears and linen. ",
    });
    expect(parsed.title).toBe("An autumn table");
    expect(parsed.excerpt).toBe("Pears.");
    expect(parsed.seoTitle).toBe("Autumn table");
    expect(parsed.seoDescription).toBe("Pears and linen.");
  });

  // The site then uses the title and the excerpt (seoTitle ?? title).
  it("reads an empty SEO title or description as none", () => {
    const parsed = postTranslationSchema.parse({
      ...TRANSLATION,
      seoTitle: "",
      seoDescription: "  ",
    });
    expect(parsed.seoTitle).toBeNull();
    expect(parsed.seoDescription).toBeNull();
  });

  // The recommended lengths only make the editor's counters warn.
  it("accepts an SEO title or description longer than recommended", () => {
    const translation = {
      ...TRANSLATION,
      seoTitle: "a".repeat(SEO_TITLE_RECOMMENDED_LENGTH + 1),
      seoDescription: "a".repeat(SEO_DESCRIPTION_RECOMMENDED_LENGTH + 1),
    };
    expect(postTranslationSchema.safeParse(translation).success).toBe(true);
  });

  it("rejects an SEO title or description past the hard limits", () => {
    expect(
      errorsOf({ ...TRANSLATION, seoTitle: "a".repeat(151), seoDescription: "a".repeat(301) }),
    ).toEqual({ seoTitle: "titleTooLong", seoDescription: "excerptTooLong" });
  });

  // The slug is checked as typed: the editor turns it into a valid one
  // before saving (slugify), the server does not fix it.
  it.each([
    { slug: "Autumn-Table", error: "slugFormat" },
    { slug: "autumn table", error: "slugFormat" },
    { slug: "decoración", error: "slugFormat" },
    { slug: "-autumn-table", error: "slugFormat" },
    { slug: "ab", error: "slugTooShort" },
    { slug: "", error: "slugTooShort" },
    { slug: "a".repeat(81), error: "slugTooLong" },
    { slug: undefined, error: "slugFormat" },
  ])("rejects the slug $slug: $error", ({ slug, error }) => {
    expect(errorsOf({ ...TRANSLATION, slug })).toEqual({ slug: error });
  });

  it("accepts a draft's provisional slug", () => {
    const draft = { ...TRANSLATION, status: "draft", slug: "untitled-9a66c7a1" };
    expect(postTranslationSchema.safeParse(draft).success).toBe(true);
  });

  it("accepts a draft without a title, an excerpt or any text", () => {
    const draft = {
      ...TRANSLATION,
      status: "draft",
      title: "",
      excerpt: " ",
      content: { type: "doc", content: [] },
      seoTitle: "",
      seoDescription: "",
    };
    expect(postTranslationSchema.safeParse(draft).success).toBe(true);
  });

  // Whether an article on the site may lose them is up to the Server
  // Action, with translationReadiness(): a Spanish version can be saved
  // half written while the article is published.
  it.each(["published", "scheduled"])("accepts an empty title and excerpt when %s", (status) => {
    const translation = { ...TRANSLATION, status, title: " ", excerpt: "" };
    expect(postTranslationSchema.safeParse(translation).success).toBe(true);
  });

  it("rejects a title or an excerpt that is too long", () => {
    expect(errorsOf({ ...TRANSLATION, title: "a".repeat(151), excerpt: "a".repeat(301) })).toEqual({
      title: "titleTooLong",
      excerpt: "excerptTooLong",
    });
  });

  it("turns any problem in the content into one code", () => {
    const content = { type: "doc", content: [{ type: "script", text: "alert(1)" }] };
    expect(errorsOf({ ...TRANSLATION, content })).toEqual({ content: "contentInvalid" });
  });

  it.each([
    { problem: "a locale the site does not have", input: { locale: "fr" } },
    { problem: "an unknown status", input: { status: "archived" } },
    { problem: "a date as text", input: { updatedAt: "2026-12-20T10:00:00.123Z" } },
    { problem: "a malformed post id", input: { postId: "abc" } },
  ])("rejects $problem", ({ input }) => {
    expect(postTranslationSchema.safeParse({ ...TRANSLATION, ...input }).success).toBe(false);
  });
});

describe("addTranslationSchema", () => {
  it.each(["blank", "copy"])("reads a Spanish version, %s", (source) => {
    const input = { postId: ID, locale: "es", source };
    expect(addTranslationSchema.parse(input)).toEqual(input);
  });

  it.each([
    { problem: "English, which every article already has", input: { locale: "en" } },
    { problem: "a locale the site does not have", input: { locale: "fr" } },
    { problem: "an unknown source", input: { source: "translate" } },
  ])("rejects $problem", ({ input }) => {
    const translation = { postId: ID, locale: "es", source: "blank", ...input };
    expect(addTranslationSchema.safeParse(translation).success).toBe(false);
  });
});

describe("deleteTranslationSchema", () => {
  it("reads the Spanish version", () => {
    expect(deleteTranslationSchema.parse({ postId: ID, locale: "es" })).toEqual({
      postId: ID,
      locale: "es",
    });
  });

  it("never deletes the English version", () => {
    expect(deleteTranslationSchema.safeParse({ postId: ID, locale: "en" }).success).toBe(false);
  });
});

describe("readinessErrors", () => {
  it("says what each field lacks", () => {
    expect(readinessErrors(["title", "slug", "excerpt", "content"])).toEqual({
      title: "titleRequired",
      slug: "slugRequired",
      excerpt: "excerptRequired",
      content: "contentRequired",
    });
  });

  it("has nothing to say when nothing is missing", () => {
    expect(readinessErrors([])).toEqual({});
  });
});

describe("publishPostSchema", () => {
  it.each(["draft", "scheduled"])("reads a %s article to publish", (expectedStatus) => {
    const input = { postId: ID, expectedStatus };
    expect(publishPostSchema.parse(input)).toEqual(input);
  });

  it.each([
    { problem: "a malformed post id", input: { postId: "abc" } },
    { problem: "a published article", input: { expectedStatus: "published" } },
    { problem: "no status", input: { expectedStatus: null } },
  ])("rejects $problem", ({ input }) => {
    const request = { postId: ID, expectedStatus: "draft", ...input };
    expect(publishPostSchema.safeParse(request).success).toBe(false);
  });
});

describe("schedulePostSchema", () => {
  it.each(["draft", "scheduled"])("reads a day for a %s article", (expectedStatus) => {
    const input = { postId: ID, expectedStatus, day: "2026-12-23" };
    expect(schedulePostSchema.parse(input)).toEqual(input);
  });

  it("accepts the 29th of February in a leap year", () => {
    const input = { postId: ID, expectedStatus: "draft", day: "2028-02-29" };
    expect(schedulePostSchema.safeParse(input).success).toBe(true);
  });

  it.each([
    { problem: "no day", input: { day: null } },
    { problem: "an empty day", input: { day: "" } },
    { problem: "a day that does not exist", input: { day: "2026-02-30" } },
    { problem: "the 29th of February in another year", input: { day: "2026-02-29" } },
    { problem: "a 13th month", input: { day: "2026-13-01" } },
    { problem: "another format", input: { day: "23/12/2026" } },
    { problem: "a time", input: { day: "2026-12-23T07:00:00Z" } },
    { problem: "a published article", input: { expectedStatus: "published" } },
    { problem: "a malformed post id", input: { postId: "abc" } },
  ])("rejects $problem", ({ input }) => {
    const request = { postId: ID, expectedStatus: "draft", day: "2026-12-23", ...input };
    expect(schedulePostSchema.safeParse(request).success).toBe(false);
  });
});

describe("unpublishPostSchema", () => {
  it("reads the post's id", () => {
    expect(unpublishPostSchema.parse({ postId: ID })).toEqual({ postId: ID });
  });

  it("rejects a malformed id", () => {
    expect(unpublishPostSchema.safeParse({ postId: "abc" }).success).toBe(false);
  });
});

describe("cancelScheduleSchema", () => {
  it("reads the post's id", () => {
    expect(cancelScheduleSchema.parse({ postId: ID })).toEqual({ postId: ID });
  });

  it("rejects a malformed id", () => {
    expect(cancelScheduleSchema.safeParse({ postId: "abc" }).success).toBe(false);
  });
});
