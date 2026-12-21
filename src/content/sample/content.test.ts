import { describe, expect, it } from "vitest";
import type { ParagraphNode } from "@/lib/content/types";
import { toRichTextDoc } from "./content";
import type { SampleDoc } from "./types";

const paragraph: ParagraphNode = { type: "paragraph", content: [{ type: "text", text: "Hello." }] };

describe("toRichTextDoc", () => {
  it("turns an image named by its file into one with its id", () => {
    const doc: SampleDoc = {
      type: "doc",
      content: [
        paragraph,
        {
          type: "image",
          attrs: {
            src: "/images/sample/vase.jpg",
            width: 1200,
            height: 800,
            alt: "A vase.",
            caption: "My vase.",
            size: "wide",
          },
        },
      ],
    };
    const ids = new Map([["/images/sample/vase.jpg", 7]]);

    expect(toRichTextDoc(doc, (src) => ids.get(src)!)).toEqual({
      type: "doc",
      content: [
        paragraph,
        { type: "image", attrs: { mediaId: 7, caption: "My vase.", size: "wide" } },
      ],
    });
  });

  it("gives an image without a size the normal one", () => {
    const doc: SampleDoc = {
      type: "doc",
      content: [{ type: "image", attrs: { src: "/a.jpg", width: 10, height: 10, alt: "A." } }],
    };

    expect(toRichTextDoc(doc, () => 1).content).toEqual([
      { type: "image", attrs: { mediaId: 1, size: "normal" } },
    ]);
  });
});
