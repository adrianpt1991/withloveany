import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import type { ImageSize } from "@/lib/content/rich-text";
import type { BlockNode, ImageFile, ImageNode, PostStatus, PostType } from "@/lib/content/types";

// The shape of the sample data (posts.ts), which the seed script
// (src/db/seed.ts) loads into the database.

// An image in a sample article's text. The sample data cannot know the id
// the database gives each image, so it names the file, with what the image
// library needs to know about it. The seed adds the file to the library and
// turns this node into an ImageNode with its id (toRichTextDoc).
export type SampleImageNode = {
  type: "image";
  attrs: ImageFile & { alt: string; caption?: string; size?: ImageSize };
};

export type SampleBlockNode = Exclude<BlockNode, ImageNode> | SampleImageNode;

export type SampleDoc = {
  type: "doc";
  content: SampleBlockNode[];
};

export type SamplePostTranslation = {
  title: string;
  slug: string;
  excerpt: string;
  coverAlt: string;
  content: SampleDoc;
  seoTitle?: string;
  seoDescription?: string;
};

export type SamplePost = {
  id: string;
  type: PostType;
  status: PostStatus;
  coverImage: ImageFile;
  // null means the post belongs to all year.
  season: Season | null;
  roomKeys: string[];
  categoryKey: string;
  tagKeys: string[];
  // ISO 8601 date-time, e.g. "2026-11-28T09:00:00Z".
  publishedAt: string;
  translations: Partial<Record<Locale, SamplePostTranslation>>;
};
