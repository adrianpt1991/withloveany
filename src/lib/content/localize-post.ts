import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import type { LocalizedPost, LocalizedTerm, RichTextDoc } from "./types";

// Turns the rows read from Postgres (src/lib/posts.ts) into the LocalizedPost
// that pages receive. Pure: no database access, so it works with plain objects.

// One post in one locale, as the main query returns it. Columns that come from
// a LEFT JOIN are null when the joined row is missing.
export type PostRow = {
  id: string;
  type: LocalizedPost["type"];
  // Never null for a published post (CHECK posts_published_at_set), but the
  // column is nullable for drafts.
  publishedAt: Date | null;
  locale: Locale;
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
  seoTitle: string | null;
  seoDescription: string | null;
  readingTime: number;
  coverUrl: string;
  coverWidth: number;
  coverHeight: number;
  // Never null: Spanish falls back to English, which is required.
  coverAlt: string;
  coverFocalX: number;
  coverFocalY: number;
  // null means the post belongs to all year.
  seasonKey: Season | null;
  seasonName: string | null;
  seasonSlug: string | null;
  categoryKey: string;
  categoryName: string | null;
  categorySlug: string | null;
};

// A room or tag of a post, translated into the post's locale.
export type TermRow = {
  postId: string;
  key: string;
  name: string | null;
  slug: string | null;
};

// `rooms` and `tags` belong to this post, in the editor's order.
//
// Missing data (a term's translation) throws instead of rendering an empty
// label: pages are prerendered, so the build stops and says why.
export function toLocalizedPost(row: PostRow, rooms: TermRow[], tags: TermRow[]): LocalizedPost {
  const { id, locale } = row;

  if (row.publishedAt === null) {
    throw new Error(`Post ${id} is published but has no publication date.`);
  }

  return {
    id,
    type: row.type,
    season:
      row.seasonKey === null
        ? null
        : toTerm(
            { key: row.seasonKey, name: row.seasonName, slug: row.seasonSlug },
            "season",
            locale,
          ),
    publishedAt: row.publishedAt.toISOString(),
    coverImage: {
      src: row.coverUrl,
      width: row.coverWidth,
      height: row.coverHeight,
      alt: row.coverAlt,
      focalX: row.coverFocalX,
      focalY: row.coverFocalY,
    },
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    // Optional in LocalizedPost: an empty value is left out rather than null.
    seoTitle: row.seoTitle ?? undefined,
    seoDescription: row.seoDescription ?? undefined,
    readingTime: row.readingTime,
    rooms: rooms.map((room) => toTerm(room, "room", locale)),
    category: toTerm(
      { key: row.categoryKey, name: row.categoryName, slug: row.categorySlug },
      "category",
      locale,
    ),
    tags: tags.map((tag) => toTerm(tag, "tag", locale)),
  };
}

// Generic over the key, so a season's key stays a Season instead of widening
// to string. The studio's preview (src/lib/studio/preview-article.ts) uses it
// too.
export function toTerm<K extends string>(
  term: { key: K; name: string | null; slug: string | null },
  kind: "season" | "room" | "category" | "tag",
  locale: Locale,
): LocalizedTerm & { key: K } {
  if (term.name === null || term.slug === null) {
    throw new Error(`The ${kind} "${term.key}" has no translation in "${locale}".`);
  }
  return { key: term.key, name: term.name, slug: term.slug };
}
