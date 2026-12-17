import { describe, expect, it } from "vitest";
import { type PostRow, type TermRow, toLocalizedPost } from "./localize-post";
import type { RichTextDoc } from "./types";

const POST_ID = "6c1fe166-bdc8-4392-984f-6e41a35fb1d6";

const content: RichTextDoc = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "Hello." }] }],
};

// A complete row, as the main query in src/lib/posts.ts returns it. Each test
// overrides only the fields it is about.
function postRow(overrides: Partial<PostRow> = {}): PostRow {
  return {
    id: POST_ID,
    type: "article",
    publishedAt: new Date("2026-10-17T09:00:00Z"),
    locale: "en",
    title: "Dried hydrangeas",
    slug: "dried-hydrangeas",
    excerpt: "The easiest autumn flowers.",
    content,
    seoTitle: null,
    seoDescription: null,
    readingTime: 2,
    coverUrl: "/images/hydrangeas.jpg",
    coverWidth: 1600,
    coverHeight: 1067,
    coverAlt: "Dried hydrangeas in a stoneware vase",
    seasonKey: "autumn",
    seasonName: "Autumn",
    seasonSlug: "autumn",
    categoryKey: "seasonal-styling",
    categoryName: "Seasonal styling",
    categorySlug: "seasonal-styling",
    ...overrides,
  };
}

function termRow(key: string, name: string | null, slug: string | null): TermRow {
  return { postId: POST_ID, key, name, slug };
}

describe("toLocalizedPost", () => {
  it("turns a row, its rooms and its tags into a LocalizedPost", () => {
    const rooms = [
      termRow("living-room", "Living room", "living-room"),
      termRow("dining", "Dining", "dining"),
    ];
    const tags = [termRow("hydrangeas", "Hydrangeas", "hydrangeas")];

    expect(toLocalizedPost(postRow(), rooms, tags)).toEqual({
      id: POST_ID,
      type: "article",
      season: { key: "autumn", name: "Autumn", slug: "autumn" },
      publishedAt: "2026-10-17T09:00:00.000Z",
      coverImage: {
        src: "/images/hydrangeas.jpg",
        width: 1600,
        height: 1067,
        alt: "Dried hydrangeas in a stoneware vase",
      },
      title: "Dried hydrangeas",
      slug: "dried-hydrangeas",
      excerpt: "The easiest autumn flowers.",
      content,
      readingTime: 2,
      // In the editor's order, and without the postId of the rows.
      rooms: [
        { key: "living-room", name: "Living room", slug: "living-room" },
        { key: "dining", name: "Dining", slug: "dining" },
      ],
      category: { key: "seasonal-styling", name: "Seasonal styling", slug: "seasonal-styling" },
      tags: [{ key: "hydrangeas", name: "Hydrangeas", slug: "hydrangeas" }],
    });
  });

  it("keeps the SEO fields that are set and leaves out the empty ones", () => {
    const post = toLocalizedPost(
      postRow({ seoTitle: "How to dry hydrangeas", seoDescription: null }),
      [],
      [],
    );

    expect(post.seoTitle).toBe("How to dry hydrangeas");
    expect(post.seoDescription).toBeUndefined();
  });

  it("gives an all-year post no season", () => {
    const post = toLocalizedPost(
      postRow({ seasonKey: null, seasonName: null, seasonSlug: null }),
      [],
      [],
    );

    expect(post.season).toBeNull();
  });

  describe("fails with a clear message when data is missing", () => {
    it("the publication date", () => {
      expect(() => toLocalizedPost(postRow({ publishedAt: null }), [], [])).toThrow(
        `Post ${POST_ID} is published but has no publication date.`,
      );
    });

    it("the cover's alt text in the post's locale", () => {
      expect(() => toLocalizedPost(postRow({ locale: "es", coverAlt: null }), [], [])).toThrow(
        `The cover of post ${POST_ID} has no alt text in "es".`,
      );
    });

    it("a room or tag translation", () => {
      const untranslated = termRow("kitchen", null, null);

      expect(() => toLocalizedPost(postRow(), [untranslated], [])).toThrow(
        'The room "kitchen" has no translation in "en".',
      );
      expect(() => toLocalizedPost(postRow(), [], [untranslated])).toThrow(
        'The tag "kitchen" has no translation in "en".',
      );
    });

    it("the category translation", () => {
      const row = postRow({ categoryName: null, categorySlug: null });

      expect(() => toLocalizedPost(row, [], [])).toThrow(
        'The category "seasonal-styling" has no translation in "en".',
      );
    });

    it("the season translation", () => {
      const row = postRow({ seasonName: null, seasonSlug: null });

      expect(() => toLocalizedPost(row, [], [])).toThrow(
        'The season "autumn" has no translation in "en".',
      );
    });
  });
});
