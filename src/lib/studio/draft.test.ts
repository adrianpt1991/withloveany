import { describe, expect, it } from "vitest";
import { readingTime } from "@/lib/content/reading-time";
import { slugSchema } from "@/lib/validation/slug";
import { emptyDoc, isProvisionalSlug, provisionalSlug } from "./draft";

describe("provisionalSlug", () => {
  it("is 'untitled-' and the start of the post's id", () => {
    expect(provisionalSlug("9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf")).toBe("untitled-9a66c7a1");
  });

  it("is a valid slug, even from an id in capitals", () => {
    const slug = provisionalSlug("9A66C7A1-71B0-4E6C-BCC1-379A33F2B7BF");
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });
});

describe("isProvisionalSlug", () => {
  it("recognizes the slug a new draft gets", () => {
    expect(isProvisionalSlug(provisionalSlug("9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf"))).toBe(true);
  });

  it.each(["untitled", "untitled-autumn", "untitled-9a66c7a1-table", "autumn-table"])(
    "does not take %s for one",
    (slug) => {
      expect(isProvisionalSlug(slug)).toBe(false);
    },
  );
});

describe("emptyDoc", () => {
  it("is a document without blocks", () => {
    expect(emptyDoc()).toEqual({ type: "doc", content: [] });
  });

  it("returns a new object each time, so changing one draft's content cannot change another's", () => {
    expect(emptyDoc()).not.toBe(emptyDoc());
  });

  it("has the shortest reading time", () => {
    expect(readingTime(emptyDoc())).toBe(1);
  });
});
