import { describe, expect, it } from "vitest";
import type { TermRow } from "@/lib/content/localize-post";
import type { ContentImage, RichTextDoc } from "@/lib/content/types";
import { type PreviewRow, toPreviewArticle } from "./preview-article";

const POST_ID = "6c1fe166-bdc8-4392-984f-6e41a35fb1d6";
const NOW = new Date("2026-12-21T10:00:00Z");

const content: RichTextDoc = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "Hello." }] }],
};

// A published article, as preview.ts reads it. Each test overrides only
// the fields it is about.
function previewRow(overrides: Partial<PreviewRow> = {}): PreviewRow {
  return {
    id: POST_ID,
    status: "published",
    publishedAt: new Date("2026-10-17T09:00:00Z"),
    scheduledAt: null,
    locale: "en",
    title: "Dried hydrangeas",
    excerpt: "The easiest autumn flowers.",
    content,
    readingTime: 2,
    coverUrl: "/images/hydrangeas.jpg",
    coverWidth: 1600,
    coverHeight: 1067,
    coverAlt: "Dried hydrangeas in a stoneware vase",
    coverFocalX: 30,
    coverFocalY: 70,
    seasonKey: "autumn",
    seasonName: "Autumn",
    seasonSlug: "autumn",
    ...overrides,
  };
}

const NO_COVER = {
  coverUrl: null,
  coverWidth: null,
  coverHeight: null,
  coverAlt: null,
  coverFocalX: null,
  coverFocalY: null,
} satisfies Partial<PreviewRow>;

function termRow(key: string, name: string | null, slug: string | null): TermRow {
  return { postId: POST_ID, key, name, slug };
}

describe("toPreviewArticle", () => {
  it("turns a published article into what its page shows", () => {
    const images = new Map<number, ContentImage>([
      [4, { src: "/images/vase.jpg", width: 800, height: 1000, alt: "A vase" }],
    ]);
    const article = toPreviewArticle(
      previewRow(),
      [termRow("living-room", "Living room", "living-room")],
      images,
      NOW,
    );

    expect(article).toEqual({
      id: POST_ID,
      season: { key: "autumn", name: "Autumn", slug: "autumn" },
      rooms: [{ key: "living-room", name: "Living room", slug: "living-room" }],
      title: "Dried hydrangeas",
      excerpt: "The easiest autumn flowers.",
      publishedAt: "2026-10-17T09:00:00.000Z",
      readingTime: 2,
      content,
      images,
      coverImage: {
        src: "/images/hydrangeas.jpg",
        width: 1600,
        height: 1067,
        alt: "Dried hydrangeas in a stoneware vase",
        focalX: 30,
        focalY: 70,
      },
    });
  });

  it("dates a scheduled article on its scheduled day", () => {
    const row = previewRow({
      status: "scheduled",
      publishedAt: null,
      scheduledAt: new Date("2027-01-08T08:00:00Z"),
    });
    expect(toPreviewArticle(row, [], new Map(), NOW).publishedAt).toBe("2027-01-08T08:00:00.000Z");
  });

  it("dates a draft today, as if it were published now", () => {
    const row = previewRow({ status: "draft", publishedAt: null });
    expect(toPreviewArticle(row, [], new Map(), NOW).publishedAt).toBe(NOW.toISOString());
  });

  it("dates a draft today even if it was published once", () => {
    const row = previewRow({ status: "draft" });
    expect(toPreviewArticle(row, [], new Map(), NOW).publishedAt).toBe(NOW.toISOString());
  });

  it("gives a draft without a cover none", () => {
    const row = previewRow({ status: "draft", ...NO_COVER });
    expect(toPreviewArticle(row, [], new Map(), NOW).coverImage).toBeNull();
  });

  it("gives an all-year article no season", () => {
    const row = previewRow({ seasonKey: null, seasonName: null, seasonSlug: null });
    expect(toPreviewArticle(row, [], new Map(), NOW).season).toBeNull();
  });

  it("reports a room without a name in the article's language", () => {
    const rooms = [termRow("kitchen", null, null)];
    expect(() => toPreviewArticle(previewRow({ locale: "es" }), rooms, new Map(), NOW)).toThrow(
      'The room "kitchen" has no translation in "es".',
    );
  });
});
