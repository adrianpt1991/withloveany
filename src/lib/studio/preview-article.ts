import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import { type TermRow, toTerm } from "@/lib/content/localize-post";
import type { ArticlePageData, ContentImage, PostStatus, RichTextDoc } from "@/lib/content/types";

// Turns the rows that the studio's preview reads (preview.ts) into what an
// article's page shows. Pure: no database access, so the tests run it with
// plain objects.

// One article in one locale, whatever its status. A draft may lack what a
// published article always has: the columns from a LEFT JOIN are null.
export type PreviewRow = {
  id: string;
  status: PostStatus;
  publishedAt: Date | null;
  scheduledAt: Date | null;
  locale: Locale;
  title: string;
  excerpt: string;
  content: RichTextDoc;
  readingTime: number;
  // The cover's columns: all null while the post has none.
  coverUrl: string | null;
  coverWidth: number | null;
  coverHeight: number | null;
  coverAlt: string | null;
  coverFocalX: number | null;
  coverFocalY: number | null;
  // null means the post belongs to all year.
  seasonKey: Season | null;
  seasonName: string | null;
  seasonSlug: string | null;
};

// `rooms` belong to this post, in the editor's order; `images` are those of
// its text. `now` is the date a draft shows: the one it would have if it
// were published now.
export function toPreviewArticle(
  row: PreviewRow,
  rooms: TermRow[],
  images: Map<number, ContentImage>,
  now: Date,
): ArticlePageData {
  const { locale } = row;

  return {
    id: row.id,
    season:
      row.seasonKey === null
        ? null
        : toTerm(
            { key: row.seasonKey, name: row.seasonName, slug: row.seasonSlug },
            "season",
            locale,
          ),
    rooms: rooms.map((room) => toTerm(room, "room", locale)),
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: previewDate(row, now).toISOString(),
    readingTime: row.readingTime,
    content: row.content,
    images,
    coverImage: toCover(row),
  };
}

// The date readers will see: when it was published, or when it is
// scheduled to be. The database's CHECK constraints set both for their
// status; `now` is only a fallback the types need.
function previewDate(row: PreviewRow, now: Date): Date {
  switch (row.status) {
    case "published":
      return row.publishedAt ?? now;
    case "scheduled":
      return row.scheduledAt ?? now;
    case "draft":
      return now;
  }
}

function toCover(row: PreviewRow): ArticlePageData["coverImage"] {
  const { coverUrl, coverWidth, coverHeight, coverAlt, coverFocalX, coverFocalY } = row;
  if (
    coverUrl === null ||
    coverWidth === null ||
    coverHeight === null ||
    coverAlt === null ||
    coverFocalX === null ||
    coverFocalY === null
  ) {
    return null;
  }
  return {
    src: coverUrl,
    width: coverWidth,
    height: coverHeight,
    alt: coverAlt,
    focalX: coverFocalX,
    focalY: coverFocalY,
  };
}
