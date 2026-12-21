import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import type { ListItemNode } from "@/lib/content/types";
import { posts } from "./posts";
import type { SampleBlockNode } from "./types";

// A document without its words: the blocks, in order, with the attributes
// every translation shares. Text, alt text and captions are left out, since
// they are what a translation changes.
function skeleton(nodes: (SampleBlockNode | ListItemNode)[]): unknown[] {
  return nodes.map((node) => {
    switch (node.type) {
      case "heading":
        return { type: node.type, level: node.attrs.level };
      case "image":
        return {
          type: node.type,
          src: node.attrs.src,
          width: node.attrs.width,
          height: node.attrs.height,
          size: node.attrs.size,
        };
      case "youtube":
        return { type: node.type, videoId: node.attrs.videoId };
      case "orderedList":
        return { type: node.type, start: node.attrs?.start, content: skeleton(node.content) };
      case "bulletList":
      case "listItem":
      case "blockquote":
        return { type: node.type, content: skeleton(node.content) };
      case "paragraph":
      case "horizontalRule":
        return { type: node.type };
    }
  });
}

describe("sample posts", () => {
  // Images, quotes and videos sit in the same places in every language.
  for (const post of posts) {
    const translations = routing.locales.flatMap((locale) => {
      const translation = post.translations[locale];
      return translation ? [{ locale, translation }] : [];
    });
    if (translations.length < 2) {
      continue;
    }

    const [reference, ...others] = translations;
    it(`"${reference.translation.title}" has the same structure in every locale`, () => {
      for (const { locale, translation } of others) {
        expect(skeleton(translation.content.content), locale).toEqual(
          skeleton(reference.translation.content.content),
        );
      }
    });
  }

  // The database allows each slug once per locale: unique (locale, slug).
  it("uses each slug only once per locale", () => {
    for (const locale of routing.locales) {
      const slugs = posts.flatMap((post) => post.translations[locale]?.slug ?? []);
      expect(new Set(slugs).size, locale).toBe(slugs.length);
    }
  });
});
