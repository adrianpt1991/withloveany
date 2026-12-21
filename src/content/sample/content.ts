import type { BlockNode, RichTextDoc } from "@/lib/content/types";
import type { SampleBlockNode, SampleDoc } from "./types";

// A sample article's text as the database stores it: each image named by
// its file becomes an ImageNode with the image's id in the library. Pure:
// the seed passes the ids the database gave the images, the tests their own.
export function toRichTextDoc(doc: SampleDoc, mediaIdOf: (src: string) => number): RichTextDoc {
  return { type: "doc", content: doc.content.map((block) => toBlockNode(block, mediaIdOf)) };
}

function toBlockNode(block: SampleBlockNode, mediaIdOf: (src: string) => number): BlockNode {
  if (block.type !== "image") {
    return block;
  }
  const { src, caption, size = "normal" } = block.attrs;
  return { type: "image", attrs: { mediaId: mediaIdOf(src), caption, size } };
}
