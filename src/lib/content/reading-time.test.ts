import { describe, expect, it } from "vitest";
import { readingTime } from "./reading-time";
import type { BlockNode, ParagraphNode, RichTextDoc } from "./types";

// readingTime counts 220 words per minute and rounds up: 220 words take 1
// minute and 221 take 2. The tests sit on that boundary, so a single word
// counted wrongly changes the result.

function doc(...content: BlockNode[]): RichTextDoc {
  return { type: "doc", content };
}

function words(count: number): string {
  return Array.from({ length: count }, () => "word").join(" ");
}

function paragraph(wordCount: number): ParagraphNode {
  return { type: "paragraph", content: [{ type: "text", text: words(wordCount) }] };
}

describe("readingTime", () => {
  it("is at least 1 minute, even for an empty document", () => {
    expect(readingTime(doc())).toBe(1);
  });

  it("rounds up at 220 words per minute", () => {
    expect(readingTime(doc(paragraph(220)))).toBe(1);
    expect(readingTime(doc(paragraph(221)))).toBe(2);
    expect(readingTime(doc(paragraph(441)))).toBe(3);
  });

  it("counts a sentence split by a link as one piece of text", () => {
    // "Dried hydrangeas." is 2 words: 218 + 2 = 220.
    const linked: ParagraphNode = {
      type: "paragraph",
      content: [
        { type: "text", text: "Dried " },
        {
          type: "text",
          text: "hydrangeas",
          marks: [{ type: "link", attrs: { href: "/journal/dried-hydrangeas" } }],
        },
        { type: "text", text: "." },
      ],
    };
    expect(readingTime(doc(paragraph(218), linked))).toBe(1);
  });

  it("keeps the words of two blocks apart", () => {
    // 110 + 111 = 221. Joined, the last and first words would count as one.
    expect(readingTime(doc(paragraph(110), paragraph(111)))).toBe(2);
  });

  it("counts headings, nested lists, quotes and image captions", () => {
    // 1 + 50 + 50 + 100 + 20 = 221: leaving out any of them gives 1 minute.
    const heading: BlockNode = {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "Steps" }],
    };
    const list: BlockNode = {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [
            paragraph(50),
            { type: "orderedList", content: [{ type: "listItem", content: [paragraph(50)] }] },
          ],
        },
      ],
    };
    const quote: BlockNode = { type: "blockquote", content: [paragraph(100)] };
    const image: BlockNode = {
      type: "image",
      attrs: { src: "/images/vase.jpg", width: 1200, height: 800, alt: "", caption: words(20) },
    };

    expect(readingTime(doc(heading, list, quote, image))).toBe(2);
  });

  it("does not count videos, rules or alt text", () => {
    const image: BlockNode = {
      type: "image",
      attrs: { src: "/images/vase.jpg", width: 1200, height: 800, alt: words(50) },
    };
    const video: BlockNode = { type: "youtube", attrs: { videoId: "abc123" } };

    expect(readingTime(doc(paragraph(220), video, { type: "horizontalRule" }, image))).toBe(1);
  });

  it("accepts paragraphs and headings without content", () => {
    const emptyHeading: BlockNode = { type: "heading", attrs: { level: 3 } };

    expect(readingTime(doc({ type: "paragraph" }, emptyHeading, paragraph(221)))).toBe(2);
  });
});
