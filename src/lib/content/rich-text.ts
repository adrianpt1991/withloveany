import type { BlockNode, ListItemNode, RichTextDoc, TextMark, TextNode } from "./types";

// The vocabulary of the rich text model (types.ts): the node and mark types
// an article's content may hold, its heading levels and its size limits.
// The editor (src/components/studio/editor/extensions.ts), the Zod schema
// (src/lib/validation/rich-text.ts) and the renderer
// (src/components/content/rich-text.tsx) all build on it:
// - the renderer's switch is exhaustive over the model's types;
// - the Zod schema is typed as the model, so it accepts nothing outside it;
// - a test checks that every node and mark of the editor's schema is listed
//   here, so the editor cannot produce what the site cannot render.

// H1 is the article's title, so the text starts at H2.
export const HEADING_LEVELS = [2, 3] as const;

export type HeadingLevel = (typeof HEADING_LEVELS)[number];

// How wide an image is on the site: "normal" fills the text column, "wide"
// is as wide as the article's cover.
export const IMAGE_SIZES = ["normal", "wide"] as const;

export type ImageSize = (typeof IMAGE_SIZES)[number];

// Characters of an image's caption.
export const CAPTION_MAX_LENGTH = 300;

// Characters of a quote's attribution: a name, perhaps with a book or a
// place ("William Morris, Hopes and Fears for Art").
export const QUOTE_ATTRIBUTION_MAX_LENGTH = 120;

type RichTextNode = RichTextDoc | BlockNode | ListItemNode | TextNode;

// `satisfies Record<…, true>` makes TypeScript check these objects against
// the model: a type that is missing, or that the model does not have, is a
// type error. Their keys are the lists the code uses at runtime.
const nodeTypes = {
  doc: true,
  text: true,
  paragraph: true,
  heading: true,
  bulletList: true,
  orderedList: true,
  listItem: true,
  blockquote: true,
  horizontalRule: true,
  image: true,
  youtube: true,
} satisfies Record<RichTextNode["type"], true>;

const markTypes = {
  bold: true,
  italic: true,
  link: true,
} satisfies Record<TextMark["type"], true>;

export const NODE_TYPES = Object.keys(nodeTypes) as RichTextNode["type"][];
export const MARK_TYPES = Object.keys(markTypes) as TextMark["type"][];

// Upper limits for one document, well above any real article (a long one
// has a few hundred nodes and 20,000 characters). They stop a tampered
// request from sending a document big or deep enough to slow the server
// down or overflow its stack.
export const RICH_TEXT_LIMITS = {
  // Levels of nodes, from the document to its text. A list inside a list
  // adds two (the list and its item): 16 leaves room for six levels of lists.
  maxDepth: 16,
  maxNodes: 10_000,
  // Characters of text, across all the text nodes.
  maxTextLength: 200_000,
  // Characters of one link's address.
  maxHrefLength: 2048,
} as const;

// The ids of the library images a document shows, each once, in order.
// Images are always blocks of the document itself: the model has none
// inside lists or quotes.
export function contentMediaIds(doc: RichTextDoc): number[] {
  const ids = doc.content.flatMap((block) => (block.type === "image" ? [block.attrs.mediaId] : []));
  return [...new Set(ids)];
}

// Whether a document has nothing to read: no blocks, or only paragraphs and
// headings without text. Tiptap's empty editor holds one empty paragraph, so
// a text that was written and then deleted is empty too. Any other block (an
// image, a video, a list, a quote, a rule) counts as content.
export function isEmptyDoc(doc: RichTextDoc): boolean {
  return doc.content.every(
    (block) =>
      (block.type === "paragraph" || block.type === "heading") &&
      (block.content ?? []).every((node) => node.text.trim() === ""),
  );
}
