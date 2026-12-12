import type { BlockNode, ListItemNode, RichTextDoc, TextNode } from "@/lib/content/types";

const WORDS_PER_MINUTE = 220;

// Estimated reading time in whole minutes, never less than 1.
export function readingTime(doc: RichTextDoc): number {
  const words = countWords(doc.content.map(blockText).join(" "));
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

// Text nodes inside one block are joined without a separator, so a word split
// across marks ("my " + link + ".") is not counted twice.
function inlineText(content: TextNode[] = []): string {
  return content.map((node) => node.text).join("");
}

// The explicit return type makes this switch exhaustive: a missing case is a type error.
function blockText(node: BlockNode | ListItemNode): string {
  switch (node.type) {
    case "paragraph":
    case "heading":
      return inlineText(node.content);
    case "bulletList":
    case "orderedList":
    case "listItem":
    case "blockquote":
      return node.content.map(blockText).join(" ");
    case "image":
      return node.attrs.caption ?? "";
    case "horizontalRule":
    case "youtube":
      return "";
  }
}
