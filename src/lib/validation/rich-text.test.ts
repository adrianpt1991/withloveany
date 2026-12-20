import { describe, expect, it } from "vitest";
import { posts } from "@/content/sample/posts";
import type { RichTextDoc } from "@/lib/content/types";
import { richTextDocSchema } from "./rich-text";

// A document with every kind of node and mark the model has.
const validDoc: RichTextDoc = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [
        { type: "text", text: "A table for " },
        { type: "text", text: "autumn", marks: [{ type: "bold" }, { type: "italic" }] },
        { type: "text", text: ", see " },
        {
          type: "text",
          text: "my last post",
          marks: [{ type: "link", attrs: { href: "/journal/autumn-table" } }],
        },
        { type: "text", text: " and " },
        {
          type: "text",
          text: "Instagram",
          marks: [{ type: "link", attrs: { href: "https://www.instagram.com/withloveany" } }],
        },
      ],
    },
    { type: "paragraph" },
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "The table" }] },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Linen" }] },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            { type: "paragraph", content: [{ type: "text", text: "Pears" }] },
            {
              type: "orderedList",
              attrs: { start: 3 },
              content: [
                {
                  type: "listItem",
                  content: [{ type: "paragraph", content: [{ type: "text", text: "Ripe" }] }],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: "blockquote",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Slow down." }] }],
    },
    { type: "horizontalRule" },
    {
      type: "image",
      attrs: {
        src: "/images/sample/kitchen-corner.jpg",
        width: 1264,
        height: 1568,
        alt: "A vase of autumn branches.",
        caption: "My favourite corner.",
      },
    },
    { type: "youtube", attrs: { videoId: "DG5SSlNQHTc" } },
  ],
};

// A document whose first paragraph holds this text with these marks.
function docWithText(text: string, marks?: unknown[]): unknown {
  return {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text, marks }] }],
  };
}

function linkTo(href: string): unknown {
  return docWithText("a link", [{ type: "link", attrs: { href } }]);
}

// A bullet list nested this many levels deep, built without recursion.
function nestedLists(levels: number): unknown {
  let list: unknown = {
    type: "bulletList",
    content: [{ type: "listItem", content: [{ type: "paragraph" }] }],
  };
  for (let level = 1; level < levels; level++) {
    list = {
      type: "bulletList",
      content: [{ type: "listItem", content: [{ type: "paragraph" }, list] }],
    };
  }
  return { type: "doc", content: [list] };
}

describe("richTextDocSchema", () => {
  it("accepts a valid document, as it is", () => {
    expect(richTextDocSchema.parse(validDoc)).toEqual(validDoc);
  });

  it("accepts a document with no blocks, as a new draft has", () => {
    expect(richTextDocSchema.safeParse({ type: "doc", content: [] }).success).toBe(true);
  });

  it("accepts the content of every sample article", () => {
    for (const post of posts) {
      for (const translation of Object.values(post.translations)) {
        expect(richTextDocSchema.safeParse(translation.content).success).toBe(true);
      }
    }
  });

  it("drops the attributes the model does not have, such as Tiptap's target and rel", () => {
    const fromTiptap = {
      type: "doc",
      content: [
        {
          type: "orderedList",
          attrs: { start: 1, type: null },
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "a link",
                      marks: [
                        {
                          type: "link",
                          attrs: {
                            href: "https://example.com",
                            target: "_blank",
                            rel: "noopener noreferrer nofollow",
                            class: null,
                            title: null,
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    expect(richTextDocSchema.parse(fromTiptap)).toEqual({
      type: "doc",
      content: [
        {
          type: "orderedList",
          attrs: { start: 1 },
          content: [
            {
              type: "listItem",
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
            },
          ],
        },
      ],
    });
  });

  it("rejects a node type the model does not have", () => {
    const doc = {
      type: "doc",
      content: [{ type: "codeBlock", content: [{ type: "text", text: "alert(1)" }] }],
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });

  it("rejects an unknown node deep inside a list", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "heading", attrs: { level: 2 } }],
            },
          ],
        },
      ],
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });

  it("rejects a mark type the model does not have", () => {
    expect(richTextDocSchema.safeParse(docWithText("struck", [{ type: "strike" }])).success).toBe(
      false,
    );
  });

  it("rejects a mark repeated on the same text", () => {
    const marks = [{ type: "bold" }, { type: "bold" }];
    expect(richTextDocSchema.safeParse(docWithText("bold", marks)).success).toBe(false);
  });

  it("rejects a level 1 heading, which is the article's title", () => {
    const doc = {
      type: "doc",
      content: [{ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Hi" }] }],
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });

  it("rejects an empty text node", () => {
    expect(richTextDocSchema.safeParse(docWithText("")).success).toBe(false);
  });

  it.each(["javascript:alert(1)", "JavaScript:alert(document.cookie)", "data:text/html,hi"])(
    "rejects a link to %j",
    (href) => {
      expect(richTextDocSchema.safeParse(linkTo(href)).success).toBe(false);
    },
  );

  it.each(["example.com", "www.example.com/path", "//example.com"])(
    "rejects a link without a protocol, %j",
    (href) => {
      expect(richTextDocSchema.safeParse(linkTo(href)).success).toBe(false);
    },
  );

  it("rejects a document with too many nodes", () => {
    const doc = {
      type: "doc",
      content: Array.from({ length: 20_000 }, () => ({
        type: "paragraph",
        content: [{ type: "text", text: "Hi" }],
      })),
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });

  it("rejects a document with too much text", () => {
    const doc = {
      type: "doc",
      content: Array.from({ length: 30 }, () => ({
        type: "paragraph",
        content: [{ type: "text", text: "a".repeat(10_000) }],
      })),
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });

  it("accepts lists nested six levels deep", () => {
    expect(richTextDocSchema.safeParse(nestedLists(6)).success).toBe(true);
  });

  it("rejects lists nested 1,000 levels deep, without overflowing the stack", () => {
    expect(richTextDocSchema.safeParse(nestedLists(1000)).success).toBe(false);
  });

  it.each([null, "text", 42, [], { type: "paragraph" }, { type: "doc" }])(
    "rejects %j, which is not a document",
    (value) => {
      expect(richTextDocSchema.safeParse(value).success).toBe(false);
    },
  );
});
