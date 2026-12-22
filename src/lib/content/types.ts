import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import type { FocalPoint } from "@/lib/media/focal-point";
import type { HeadingLevel, ImageSize } from "./rich-text";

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

// Rendered as the pull quote. Its attribution, if it has one, is plain text
// shown under it. Quotes saved before it existed have no attrs.
export type BlockquoteNode = {
  type: "blockquote";
  attrs?: { attribution?: string };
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

// An image of the library inside the text. Only its id: the file, its size
// and its alt text are the library's, read when the article is shown. The
// caption is the article's, so each translation has its own.
export type ImageNode = {
  type: "image";
  attrs: { mediaId: number; caption?: string; size: ImageSize };
};

// What the site needs to show an image of the text: its file, and its alt
// text in the page's language.
export type ContentImage = ImageFile & { alt: string };

// A YouTube video: only its id (src/lib/content/youtube.ts).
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
// its own accent colors (getSeasonThemes). Their names and slugs are data.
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

// Posts.

// Only articles for now. The database enum (src/db/schema/enums.ts) has the
// same values.
export type PostType = "article";

// In the order of a post's life. The database enum (src/db/schema/enums.ts)
// and the studio's filters are built from this list.
export const POST_STATUSES = ["draft", "scheduled", "published"] as const;

export type PostStatus = (typeof POST_STATUSES)[number];

// A post flattened for one locale: what pages receive.
export type LocalizedPost = {
  id: string;
  type: PostType;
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

// A published article for its page: the post, and the images of its text by
// their id in the library. An id missing from the map is an image the
// library no longer has.
export type LocalizedArticle = LocalizedPost & { images: Map<number, ContentImage> };

// What an article's page shows (src/components/article/article-view.tsx):
// a published article (LocalizedArticle fits it as it is), or any article
// in the studio's preview. A draft may have no cover yet: null. The page
// shows neither the category nor the tags, which a draft may lack too.
export type ArticlePageData = Pick<
  LocalizedArticle,
  | "id"
  | "season"
  | "rooms"
  | "title"
  | "excerpt"
  | "publishedAt"
  | "readingTime"
  | "content"
  | "images"
> & { coverImage: LocalizedPost["coverImage"] | null };
