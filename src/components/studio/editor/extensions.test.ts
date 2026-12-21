import { describe, expect, it } from "vitest";
import { toRichTextDoc } from "@/content/sample/content";
import { posts } from "@/content/sample/posts";
import { MARK_TYPES, NODE_TYPES } from "@/lib/content/rich-text";
import type { RichTextDoc } from "@/lib/content/types";
import { richTextDocSchema } from "@/lib/validation/rich-text";
import { canEditContent, editorDocument, editorSchema } from "./extensions";

// The editor may only write what the model has, which is what the site can
// render and the Zod schema accepts.

// Everything the editor can write: every node and mark of the model.
const editorDoc: RichTextDoc = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Plain, " },
        { type: "text", text: "bold", marks: [{ type: "bold" }] },
        { type: "text", text: ", " },
        { type: "text", text: "italic", marks: [{ type: "italic" }] },
        { type: "text", text: " and " },
        {
          type: "text",
          text: "a link",
          marks: [{ type: "link", attrs: { href: "https://example.com" } }],
        },
      ],
    },
    { type: "paragraph" },
    { type: "image", attrs: { mediaId: 3, caption: "A vase.", size: "wide" } },
    { type: "image", attrs: { mediaId: 4, size: "normal" } },
    {
      type: "blockquote",
      attrs: { attribution: "William Morris" },
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Have nothing in your house" }] },
        {
          type: "paragraph",
          content: [{ type: "text", text: "that you do not know to be useful." }],
        },
      ],
    },
    // As a quote without an attribution is saved: the Zod schema drops the
    // editor's null.
    {
      type: "blockquote",
      attrs: {},
      content: [{ type: "paragraph", content: [{ type: "text", text: "Slow down." }] }],
    },
    { type: "horizontalRule" },
    { type: "youtube", attrs: { videoId: "DG5SSlNQHTc" } },
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Two" }] },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Three" }] },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            { type: "paragraph", content: [{ type: "text", text: "Item" }] },
            { type: "paragraph", content: [{ type: "text", text: "More" }] },
            {
              type: "orderedList",
              attrs: { start: 2 },
              content: [
                {
                  type: "listItem",
                  content: [{ type: "paragraph", content: [{ type: "text", text: "Nested" }] }],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

describe("the editor's schema", () => {
  // Both ways: the editor writes nothing the site cannot render, and every
  // block the site renders can be written in the editor.
  it("has exactly the node types the model has", () => {
    expect(Object.keys(editorSchema.nodes).toSorted()).toEqual(NODE_TYPES.toSorted());
  });

  it("only has mark types the model has", () => {
    const markTypes = Object.keys(editorSchema.marks);
    expect(markTypes.filter((type) => !MARK_TYPES.includes(type as never))).toEqual([]);
  });

  it("writes documents the Zod schema accepts", () => {
    const saved = editorSchema.nodeFromJSON(editorDoc).toJSON();
    expect(richTextDocSchema.safeParse(saved).success).toBe(true);
  });

  it("gives an image no caption until it has one", () => {
    const [, , , image] = editorDocument(editorDoc).content;
    expect(image).toEqual({ type: "image", attrs: { mediaId: 4, caption: null, size: "normal" } });
  });

  it("does not allow an image inside a list item", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph" }, { type: "image", attrs: { mediaId: 3 } }],
            },
          ],
        },
      ],
    } as RichTextDoc;
    expect(canEditContent(doc)).toBe(false);
  });

  it("gives a quote no attribution until it has one, also one saved before attributions", () => {
    const [quote] = editorDocument({
      type: "doc",
      content: [
        {
          type: "blockquote",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Slow down." }] }],
        },
      ],
    }).content;
    expect(quote).toMatchObject({ type: "blockquote", attrs: { attribution: null } });
  });

  it("does not allow a heading inside a quote", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "blockquote",
          content: [
            { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "No" }] },
          ],
        },
      ],
      // The model does not allow it either.
    } as unknown as RichTextDoc;
    expect(canEditContent(doc)).toBe(false);
  });

  it("does not allow a heading inside a list item", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                { type: "paragraph" },
                { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "No" }] },
              ],
            },
          ],
        },
      ],
    } as RichTextDoc;
    expect(canEditContent(doc)).toBe(false);
  });
});

describe("canEditContent", () => {
  it("accepts what the editor writes", () => {
    expect(canEditContent(editorDoc)).toBe(true);
  });

  it("accepts a document with no blocks, as a new draft has", () => {
    expect(canEditContent({ type: "doc", content: [] })).toBe(true);
  });

  it("opens every sample article, as the seed stores it", () => {
    for (const post of posts) {
      for (const translation of Object.values(post.translations)) {
        expect(canEditContent(toRichTextDoc(translation.content, () => 1))).toBe(true);
      }
    }
  });

  it("turns down a document with a node type the model does not have", () => {
    const doc = { type: "doc", content: [{ type: "table" }] } as unknown as RichTextDoc;
    expect(canEditContent(doc)).toBe(false);
  });
});

describe("editorDocument", () => {
  it("gives a document with no blocks the editor's empty paragraph", () => {
    expect(editorDocument({ type: "doc", content: [] })).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });

  it("gives a mark all its attributes, as the editor does", () => {
    const doc = editorDocument({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "a link",
              marks: [{ type: "link", attrs: { href: "https://example.com" } }],
            },
          ],
        },
      ],
    });
    expect(doc.content[0]).toMatchObject({
      content: [{ marks: [{ attrs: { href: "https://example.com", target: null, rel: null } }] }],
    });
  });

  it("changes nothing that is saved", () => {
    // The Zod schema drops the attributes the site does not use.
    expect(richTextDocSchema.parse(editorDocument(editorDoc))).toEqual(editorDoc);
  });
});
