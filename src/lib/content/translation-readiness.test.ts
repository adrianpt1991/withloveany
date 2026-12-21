import { describe, expect, it } from "vitest";
import { NEW_POST_TITLE, provisionalSlug } from "@/lib/studio/draft";
import { translationReadiness } from "./translation-readiness";

const READY = {
  title: "An autumn table",
  slug: "an-autumn-table",
  excerpt: "Pears, linen and candlelight.",
  content: {
    type: "doc" as const,
    content: [{ type: "paragraph" as const, content: [{ type: "text" as const, text: "Hello" }] }],
  },
};

describe("translationReadiness", () => {
  it("is ready with a title, a slug, an excerpt and some text", () => {
    expect(translationReadiness(READY)).toEqual({ ready: true, missing: [] });
  });

  it("lists everything a new draft lacks, in the editor's order", () => {
    const draft = {
      title: NEW_POST_TITLE,
      slug: provisionalSlug("9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf"),
      excerpt: "",
      content: { type: "doc" as const, content: [] },
    };
    expect(translationReadiness(draft)).toEqual({
      ready: false,
      missing: ["title", "slug", "excerpt", "content"],
    });
  });

  it.each([
    { field: "title", change: { title: "  " } },
    { field: "title", change: { title: ` ${NEW_POST_TITLE} ` } },
    { field: "slug", change: { slug: "Autumn Table" } },
    { field: "slug", change: { slug: "untitled-9a66c7a1" } },
    { field: "excerpt", change: { excerpt: "\n" } },
    { field: "content", change: { content: { type: "doc" as const, content: [] } } },
  ])("is not ready without a $field: $change", ({ field, change }) => {
    expect(translationReadiness({ ...READY, ...change })).toEqual({
      ready: false,
      missing: [field],
    });
  });

  it("counts an image alone as text", () => {
    const content = {
      type: "doc" as const,
      content: [{ type: "image" as const, attrs: { mediaId: 1, size: "normal" as const } }],
    };
    expect(translationReadiness({ ...READY, content }).ready).toBe(true);
  });
});
