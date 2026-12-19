import { describe, expect, it } from "vitest";
import { readingTime } from "@/lib/content/reading-time";
import { emptyDoc, provisionalSlug } from "./draft";

describe("provisionalSlug", () => {
  it("is 'untitled-' and the start of the post's id", () => {
    expect(provisionalSlug("9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf")).toBe("untitled-9a66c7a1");
  });

  it("is made of lowercase letters, digits and single hyphens", () => {
    expect(provisionalSlug("9A66C7A1-71B0-4E6C-BCC1-379A33F2B7BF")).toMatch(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
    );
  });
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
