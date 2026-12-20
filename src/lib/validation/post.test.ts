import { describe, expect, it } from "vitest";
import * as z from "zod";
import { VALIDATION_ERRORS } from "./errors";
import {
  deleteDraftSchema,
  postCoverSchema,
  postIdSchema,
  postSettingsSchema,
  type PostSettings,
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
