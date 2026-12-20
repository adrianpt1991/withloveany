import * as z from "zod";
import { isInternalPath, isSafeHref } from "@/lib/content/links";
import { HEADING_LEVELS, MARK_TYPES, RICH_TEXT_LIMITS } from "@/lib/content/rich-text";
import type { RichTextDoc } from "@/lib/content/types";
import { ALT_MAX_LENGTH } from "@/lib/media/upload-rules";

// The Zod schema of an article's content: a Tiptap document as the model
// describes it (src/lib/content/types.ts). The server never trusts the JSON
// the editor sends: every write of content goes through this schema.
//
// - A node or mark whose type the model does not have is rejected.
// - Attributes the model has are checked. Those it does not have are
//   dropped: Tiptap adds some the site does not use, such as a link's
//   target and rel, or an ordered list's type.
// - Before any of that, the document's size and depth are measured.

// A link's address: a path on this site, or http, https or mailto.
const hrefSchema = z.string().refine(isSafeHref);

const markSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({ type: z.literal("link"), attrs: z.object({ href: hrefSchema }) }),
]);

// Each mark at most once: bold twice means nothing.
function hasUniqueTypes(marks: { type: string }[]): boolean {
  return new Set(marks.map((mark) => mark.type)).size === marks.length;
}

// ProseMirror never writes an empty text node.
const textSchema = z.object({
  type: z.literal("text"),
  text: z.string().min(1).max(RICH_TEXT_LIMITS.maxTextLength),
  marks: z.array(markSchema).max(MARK_TYPES.length).refine(hasUniqueTypes).optional(),
});

// Tiptap omits `content` when a paragraph or heading is empty.
const paragraphSchema = z.object({
  type: z.literal("paragraph"),
  content: z.array(textSchema).optional(),
});

const headingSchema = z.object({
  type: z.literal("heading"),
  attrs: z.object({ level: z.literal(HEADING_LEVELS) }),
  content: z.array(textSchema).optional(),
});

// Lists and their items refer to each other: an item can hold a list. The
// getters let each schema use the other before it is defined (Zod's way of
// writing recursive schemas).
const bulletListSchema = z.object({
  type: z.literal("bulletList"),
  get content() {
    return z.array(listItemSchema).min(1);
  },
});

const orderedListSchema = z.object({
  type: z.literal("orderedList"),
  attrs: z.object({ start: z.number().int().min(0).max(100_000) }).optional(),
  get content() {
    return z.array(listItemSchema).min(1);
  },
});

const listItemSchema = z.object({
  type: z.literal("listItem"),
  get content() {
    return z
      .array(z.discriminatedUnion("type", [paragraphSchema, bulletListSchema, orderedListSchema]))
      .min(1);
  },
});

const blockquoteSchema = z.object({
  type: z.literal("blockquote"),
  content: z.array(paragraphSchema).min(1),
});

const horizontalRuleSchema = z.object({ type: z.literal("horizontalRule") });

// An image as the sample articles hold it: a file on this site or an https
// URL (next/image only loads the hosts in next.config.ts).
const imageSrcSchema = z
  .string()
  .max(RICH_TEXT_LIMITS.maxHrefLength)
  .refine((src) => isInternalPath(src) || URL.parse(src)?.protocol === "https:");

const imageSchema = z.object({
  type: z.literal("image"),
  attrs: z.object({
    src: imageSrcSchema,
    width: z.number().int().positive().max(20_000),
    height: z.number().int().positive().max(20_000),
    alt: z.string().max(ALT_MAX_LENGTH),
    caption: z.string().max(300).optional(),
  }),
});

// A YouTube video id: 11 letters, digits, "-" or "_".
const youtubeSchema = z.object({
  type: z.literal("youtube"),
  attrs: z.object({ videoId: z.string().regex(/^[\w-]{11}$/) }),
});

const blockSchema = z.discriminatedUnion("type", [
  paragraphSchema,
  headingSchema,
  bulletListSchema,
  orderedListSchema,
  blockquoteSchema,
  horizontalRuleSchema,
  imageSchema,
  youtubeSchema,
]);

const docSchema = z.object({
  type: z.literal("doc"),
  content: z.array(blockSchema),
});

// Whether a document stays within RICH_TEXT_LIMITS. It walks the JSON with a
// list of pending nodes instead of a recursive function, and stops as soon
// as a limit is passed: a document nested a million levels deep is turned
// down after 16, without overflowing the stack.
function isWithinLimits(value: unknown): boolean {
  const pending: { node: unknown; depth: number }[] = [{ node: value, depth: 1 }];
  let nodeCount = 0;
  let textLength = 0;

  while (pending.length > 0) {
    const { node, depth } = pending.pop()!;

    if (typeof node !== "object" || node === null) {
      continue;
    }
    nodeCount++;
    if (depth > RICH_TEXT_LIMITS.maxDepth) {
      return false;
    }

    const { text, content } = node as { text?: unknown; content?: unknown };

    if (typeof text === "string") {
      textLength += text.length;
      if (textLength > RICH_TEXT_LIMITS.maxTextLength) {
        return false;
      }
    }

    if (Array.isArray(content)) {
      // Counted before they are queued: a single array of a million
      // paragraphs is turned down without copying it.
      if (nodeCount + pending.length + content.length > RICH_TEXT_LIMITS.maxNodes) {
        return false;
      }
      for (const child of content) {
        pending.push({ node: child, depth: depth + 1 });
      }
    }
  }

  return true;
}

// First the limits, then the shape. pipe() only runs the second schema when
// the first one passes, so Zod's recursive parsing never sees a document
// that is too big or too deep.
//
// Typed as the model: TypeScript rejects this schema if it could accept
// anything RichTextDoc does not describe.
export const richTextDocSchema: z.ZodType<RichTextDoc> = z
  .unknown()
  .refine(isWithinLimits)
  .pipe(docSchema);
