import { describe, expect, it } from "vitest";
import { contentMediaIds } from "./rich-text";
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
