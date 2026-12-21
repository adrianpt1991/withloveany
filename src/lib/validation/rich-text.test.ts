import { describe, expect, it } from "vitest";
import { toRichTextDoc } from "@/content/sample/content";
import { posts } from "@/content/sample/posts";
import { CAPTION_MAX_LENGTH, QUOTE_ATTRIBUTION_MAX_LENGTH } from "@/lib/content/rich-text";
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
    {
      type: "blockquote",
      attrs: { attribution: "William Morris" },
      content: [{ type: "paragraph", content: [{ type: "text", text: "Have nothing…" }] }],
    },
    { type: "horizontalRule" },
    { type: "image", attrs: { mediaId: 12, caption: "My favourite corner.", size: "wide" } },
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

  it("accepts the content of every sample article, as the seed stores it", () => {
    for (const post of posts) {
      for (const translation of Object.values(post.translations)) {
        // Any id will do: the schema does not look the images up.
        const content = toRichTextDoc(translation.content, () => 1);
        expect(richTextDocSchema.safeParse(content).success).toBe(true);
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

describe("richTextDocSchema: images", () => {
  function docWithImage(attrs: unknown): unknown {
    return { type: "doc", content: [{ type: "image", attrs }] };
  }

  it("accepts an image of the library, with a caption and a size", () => {
    const doc = docWithImage({ mediaId: 3, caption: "A vase.", size: "normal" });
    expect(richTextDocSchema.parse(doc)).toEqual(doc);
  });

  it("rejects an image without an id, or with an id that is not a whole number", () => {
    expect(richTextDocSchema.safeParse(docWithImage({ size: "normal" })).success).toBe(false);
    expect(
      richTextDocSchema.safeParse(docWithImage({ mediaId: "3", size: "normal" })).success,
    ).toBe(false);
    expect(
      richTextDocSchema.safeParse(docWithImage({ mediaId: 1.5, size: "normal" })).success,
    ).toBe(false);
  });

  it("rejects a size the model does not have", () => {
    expect(richTextDocSchema.safeParse(docWithImage({ mediaId: 3, size: "huge" })).success).toBe(
      false,
    );
  });

  it("rejects a caption that is too long", () => {
    const caption = "a".repeat(CAPTION_MAX_LENGTH + 1);
    expect(
      richTextDocSchema.safeParse(docWithImage({ mediaId: 3, caption, size: "normal" })).success,
    ).toBe(false);
  });

  it("drops an empty caption, and the null Tiptap writes for a missing one", () => {
    for (const caption of [null, "", "   "]) {
      const parsed = richTextDocSchema.parse(docWithImage({ mediaId: 3, caption, size: "normal" }));
      expect(parsed.content[0]).toEqual({ type: "image", attrs: { mediaId: 3, size: "normal" } });
    }
  });

  it("trims a caption", () => {
    const parsed = richTextDocSchema.parse(
      docWithImage({ mediaId: 3, caption: "  A vase.  ", size: "normal" }),
    );
    expect(parsed.content[0]).toEqual({
      type: "image",
      attrs: { mediaId: 3, caption: "A vase.", size: "normal" },
    });
  });

  it("rejects an image that names its file, as the text held them before", () => {
    const doc = docWithImage({ src: "/images/sample/vase.jpg", width: 10, height: 10, alt: "A." });
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });
});

describe("richTextDocSchema: quotes", () => {
  function docWithQuote(attrs: unknown): unknown {
    return {
      type: "doc",
      content: [
        {
          type: "blockquote",
          attrs,
          content: [{ type: "paragraph", content: [{ type: "text", text: "Slow down." }] }],
        },
      ],
    };
  }

  it("accepts a quote with an attribution", () => {
    const doc = docWithQuote({ attribution: "William Morris" });
    expect(richTextDocSchema.parse(doc)).toEqual(doc);
  });

  it("accepts a quote without attrs, as those saved before attributions", () => {
    const doc = docWithQuote(undefined);
    expect(richTextDocSchema.parse(doc)).toEqual(doc);
  });

  it("drops an empty attribution, and the null Tiptap writes for a missing one", () => {
    for (const attribution of [null, "", "   "]) {
      const parsed = richTextDocSchema.parse(docWithQuote({ attribution }));
      // toEqual takes a property set to undefined as missing, as JSON does.
      expect(parsed.content[0]).toEqual({
        type: "blockquote",
        attrs: {},
        content: [{ type: "paragraph", content: [{ type: "text", text: "Slow down." }] }],
      });
    }
  });

  it("trims an attribution", () => {
    const parsed = richTextDocSchema.parse(docWithQuote({ attribution: "  Any  " }));
    expect(parsed.content[0]).toMatchObject({ attrs: { attribution: "Any" } });
  });

  it("rejects an attribution that is too long, or that is not text", () => {
    const attribution = "a".repeat(QUOTE_ATTRIBUTION_MAX_LENGTH + 1);
    expect(richTextDocSchema.safeParse(docWithQuote({ attribution })).success).toBe(false);
    expect(richTextDocSchema.safeParse(docWithQuote({ attribution: 42 })).success).toBe(false);
  });

  it("rejects a quote holding something other than paragraphs", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "blockquote",
          content: [
            { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "A" }] },
          ],
        },
      ],
    };
    expect(richTextDocSchema.safeParse(doc).success).toBe(false);
  });
});

describe("richTextDocSchema: videos", () => {
  function docWithVideo(videoId: unknown): unknown {
    return { type: "doc", content: [{ type: "youtube", attrs: { videoId } }] };
  }

  it("accepts a YouTube video id", () => {
    const doc = docWithVideo("DG5SSlNQHTc");
    expect(richTextDocSchema.parse(doc)).toEqual(doc);
  });

  it("rejects an address instead of an id, or an id of the wrong length", () => {
    for (const videoId of ["https://youtu.be/DG5SSlNQHTc", "DG5SSlNQHT", "DG5SSlNQHTc1", 42]) {
      expect(richTextDocSchema.safeParse(docWithVideo(videoId)).success).toBe(false);
    }
  });
});
