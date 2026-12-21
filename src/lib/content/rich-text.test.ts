import { describe, expect, it } from "vitest";
import { contentMediaIds, isEmptyDoc } from "./rich-text";
import type { BlockNode } from "./types";

function image(mediaId: number): BlockNode {
  return { type: "image", attrs: { mediaId, size: "normal" } };
}

describe("contentMediaIds", () => {
  it("lists the images of a document, in order", () => {
    const doc = {
      type: "doc" as const,
      content: [image(4), { type: "paragraph" as const }, image(2)],
    };
    expect(contentMediaIds(doc)).toEqual([4, 2]);
  });

  it("lists an image shown twice once", () => {
    expect(contentMediaIds({ type: "doc", content: [image(4), image(4)] })).toEqual([4]);
  });

  it("is empty for a document without images", () => {
    expect(contentMediaIds({ type: "doc", content: [] })).toEqual([]);
  });
});

describe("isEmptyDoc", () => {
  it.each([
    { name: "a document without blocks", content: [] },
    { name: "Tiptap's empty editor: one empty paragraph", content: [{ type: "paragraph" }] },
    {
      name: "paragraphs and headings with only spaces",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "  " }] },
        { type: "heading", attrs: { level: 2 }, content: [] },
      ],
    },
  ] as { name: string; content: BlockNode[] }[])("is empty for $name", ({ content }) => {
    expect(isEmptyDoc({ type: "doc", content })).toBe(true);
  });

  it.each([
    {
      name: "a paragraph with text",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Pears" }] }],
    },
    { name: "an image alone", content: [image(4)] },
    { name: "a video alone", content: [{ type: "youtube", attrs: { videoId: "tBnpcFHDqdI" } }] },
    {
      name: "a rule after an empty paragraph",
      content: [{ type: "paragraph" }, { type: "horizontalRule" }],
    },
  ] as { name: string; content: BlockNode[] }[])("is not empty with $name", ({ content }) => {
    expect(isEmptyDoc({ type: "doc", content })).toBe(false);
  });
});
