import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import type { FocalPoint } from "@/lib/media/focal-point";
import type { HeadingLevel } from "./rich-text";

// Rich text: the exact shape of Tiptap's JSON document.
// Every node is discriminated by its `type` field.

export type TextMark =
  { type: "bold" } | { type: "italic" } | { type: "link"; attrs: { href: string } };

export type TextNode = {
  type: "text";
  text: string;
  marks?: TextMark[];
};

// Tiptap omits `content` when a paragraph or heading is empty.
export type ParagraphNode = {
  type: "paragraph";
  content?: TextNode[];
};

export type HeadingNode = {
  type: "heading";
  attrs: { level: HeadingLevel };
  content?: TextNode[];
};

export type ListItemNode = {
  type: "listItem";
  content: (ParagraphNode | BulletListNode | OrderedListNode)[];
};

export type BulletListNode = {
  type: "bulletList";
  content: ListItemNode[];
};

export type OrderedListNode = {
  type: "orderedList";
  attrs?: { start: number };
  content: ListItemNode[];
};

// Rendered as the pull quote.
export type BlockquoteNode = {
  type: "blockquote";
  content: ParagraphNode[];
};

export type HorizontalRuleNode = {
  type: "horizontalRule";
};

// An image file and its intrinsic size, as next/image needs it.
// Alt text lives wherever the locale is known.
export type ImageFile = {
  src: string;
  width: number;
  height: number;
};

// An image of the library shown cropped, with the point its crops keep in
// view. The sample data has no focal point: the database holds it.
export type CoverImage = ImageFile & FocalPoint;

export type ImageNode = {
  type: "image";
  attrs: ImageFile & { alt: string; caption?: string };
};

export type YoutubeNode = {
  type: "youtube";
  attrs: { videoId: string };
};

export type BlockNode =
  | ParagraphNode
  | HeadingNode
  | BulletListNode
  | OrderedListNode
  | BlockquoteNode
  | HorizontalRuleNode
  | ImageNode
  | YoutubeNode;

export type RichTextDoc = {
  type: "doc";
  content: BlockNode[];
};

// Taxonomy: seasons, rooms, categories and tags are data, editable from
// /studio. Each term has a stable key plus a name and a slug per locale.

export type TermTranslation = {
  name: string;
  slug: string;
};

export type TaxonomyTerm = {
  key: string;
  translations: Record<Locale, TermTranslation>;
};

// The season keys are fixed, because the code depends on them: each one has
// its own accent color in globals.css. Their names and slugs are data.
export type SeasonTerm = TaxonomyTerm & { key: Season };
// A room's photo is its tile on the home page. null means it has no photo
// yet (in phase 2, a nullable column), and the tile shows an empty frame.
export type Room = TaxonomyTerm & { coverImage: ImageFile | null };
export type Category = TaxonomyTerm;
export type Tag = TaxonomyTerm;

export type LocalizedTerm = {
  key: string;
  name: string;
  slug: string;
};

export type LocalizedSeason = LocalizedTerm & { key: Season };

export type LocalizedRoom = LocalizedTerm & { coverImage: CoverImage | null };

// Posts: shared fields on Post, per-locale fields on PostTranslation.

// In the order of a post's life. The database enum (src/db/schema/enums.ts)
// and the studio's filters are built from this list.
export const POST_STATUSES = ["draft", "scheduled", "published"] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

export type PostTranslation = {
  title: string;
  slug: string;
  excerpt: string;
  coverAlt: string;
  content: RichTextDoc;
  seoTitle?: string;
  seoDescription?: string;
};

export type Post = {
  id: string;
  type: "article";
  status: PostStatus;
  coverImage: ImageFile;
  // null means the post belongs to all year.
  season: Season | null;
  roomKeys: string[];
  categoryKey: string;
  tagKeys: string[];
  // ISO 8601 date-time, e.g. "2026-11-28T09:00:00Z".
  publishedAt: string;
  translations: Partial<Record<Locale, PostTranslation>>;
};

// A post flattened for one locale: what pages receive.
export type LocalizedPost = {
  id: string;
  type: Post["type"];
  // null means the post belongs to all year.
  season: LocalizedSeason | null;
  publishedAt: string;
  coverImage: CoverImage & { alt: string };
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
  seoTitle?: string;
  seoDescription?: string;
  // Minutes.
  readingTime: number;
  rooms: LocalizedTerm[];
  category: LocalizedTerm;
  tags: LocalizedTerm[];
};
