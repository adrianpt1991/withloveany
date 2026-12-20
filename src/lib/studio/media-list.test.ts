import { describe, expect, it } from "vitest";
import { MAX_IMAGE_ID } from "@/lib/validation/media";
import {
  altIn,
  formatName,
  MAX_MEDIA_SHOWN,
  MEDIA_PAGE_SIZE,
  mediaListHref,
  parseMediaListParams,
  parsePickerParams,
  pickerHref,
} from "./media-list";
import { MAX_QUERY_LENGTH } from "./post-list";

describe("parseMediaListParams", () => {
  it("reads every parameter", () => {
    expect(parseMediaListParams({ q: "vase", limit: "48", image: "12" })).toEqual({
      query: "vase",
      limit: 48,
      imageId: 12,
    });
  });

  it("shows the first page without parameters", () => {
    expect(parseMediaListParams({})).toEqual({
      query: undefined,
      limit: MEDIA_PAGE_SIZE,
      imageId: undefined,
    });
  });

  it("trims the search and treats a blank one as no search", () => {
    expect(parseMediaListParams({ q: "  candle  " }).query).toBe("candle");
    expect(parseMediaListParams({ q: "   " }).query).toBeUndefined();
  });

  it("cuts a long search", () => {
    const query = parseMediaListParams({ q: "a".repeat(MAX_QUERY_LENGTH + 10) }).query;
    expect(query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it.each([
    { limit: "1", shown: MEDIA_PAGE_SIZE },
    { limit: "25", shown: MEDIA_PAGE_SIZE * 2 },
    { limit: "72", shown: 72 },
    { limit: "100000", shown: MAX_MEDIA_SHOWN },
  ])("rounds the limit $limit up to whole pages", ({ limit, shown }) => {
    expect(parseMediaListParams({ limit }).limit).toBe(shown);
  });

  it.each(["0", "-24", "abc", "1e3", "", "99999999999999999999"])(
    "ignores the limit %j",
    (limit) => {
      expect(parseMediaListParams({ limit }).limit).toBe(MEDIA_PAGE_SIZE);
    },
  );

  it.each(["0", "-1", "1.5", "abc", "", String(MAX_IMAGE_ID + 1)])(
    "ignores the image %j",
    (image) => {
      expect(parseMediaListParams({ image }).imageId).toBeUndefined();
    },
  );

  it("ignores repeated parameters, which arrive as an array", () => {
    expect(parseMediaListParams({ q: ["a", "b"], limit: ["48", "72"], image: ["1", "2"] })).toEqual(
      { query: undefined, limit: MEDIA_PAGE_SIZE, imageId: undefined },
    );
  });
});

describe("mediaListHref", () => {
  it("leaves out the defaults", () => {
    expect(mediaListHref({})).toBe("/studio/media");
    expect(mediaListHref({ limit: MEDIA_PAGE_SIZE })).toBe("/studio/media");
  });

  it("writes every parameter", () => {
    expect(mediaListHref({ query: "dried flowers", limit: 48, imageId: 7 })).toBe(
      "/studio/media?q=dried+flowers&limit=48&image=7",
    );
  });

  it("round-trips through parseMediaListParams", () => {
    const params = { query: "50% off & more", limit: 72, imageId: 3 };
    const search = new URLSearchParams(mediaListHref(params).split("?")[1]);
    expect(parseMediaListParams(Object.fromEntries(search))).toEqual(params);
  });
});

describe("parsePickerParams", () => {
  it("reads the search and the offset", () => {
    expect(parsePickerParams(new URLSearchParams("q=vase&offset=24"))).toEqual({
      query: "vase",
      offset: 24,
    });
  });

  it("starts at the first page of every image", () => {
    expect(parsePickerParams(new URLSearchParams())).toEqual({ query: undefined, offset: 0 });
  });

  it.each(["offset=-1", "offset=abc", "offset=10001", "offset=1&offset=2"])(
    "ignores %j",
    (search) => {
      expect(parsePickerParams(new URLSearchParams(search)).offset).toBe(0);
    },
  );

  it("ignores a repeated search", () => {
    expect(parsePickerParams(new URLSearchParams("q=a&q=b")).query).toBeUndefined();
  });
});

describe("pickerHref", () => {
  it("leaves out the defaults", () => {
    expect(pickerHref({ offset: 0 })).toBe("/api/studio/media");
  });

  it("writes the search and the offset", () => {
    expect(pickerHref({ query: "vase", offset: 24 })).toBe("/api/studio/media?q=vase&offset=24");
  });
});

describe("altIn", () => {
  const image = { altEn: "A ribbed vase", altEs: "Un jarrón acanalado" };

  it("gives the text in each language", () => {
    expect(altIn(image, "en")).toBe("A ribbed vase");
    expect(altIn(image, "es")).toBe("Un jarrón acanalado");
  });

  it("falls back to English", () => {
    expect(altIn({ ...image, altEs: null }, "es")).toBe("A ribbed vase");
  });
});

describe("formatName", () => {
  it.each([
    { mimeType: "image/jpeg", name: "JPEG" },
    { mimeType: "image/png", name: "PNG" },
    { mimeType: "image/webp", name: "WebP" },
    { mimeType: "image/avif", name: "image/avif" },
  ])("names $mimeType", ({ mimeType, name }) => {
    expect(formatName(mimeType)).toBe(name);
  });
});
