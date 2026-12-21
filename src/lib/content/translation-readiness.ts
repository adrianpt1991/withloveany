import { isProvisionalSlug, NEW_POST_TITLE } from "@/lib/studio/draft";
import { slugSchema } from "@/lib/validation/slug";
import { isEmptyDoc } from "./rich-text";
import type { RichTextDoc } from "./types";

// When a translation of an article is ready for the site. The one place this
// rule is written; everything else asks it:
// - the studio, for the status of each language tab and in the lists;
// - publishing, which needs the English translation ready;
// - the site, which only shows the ready translations of published
//   articles. Its queries read the result, which every save stores in
//   post_translations.ready, as it stores the reading time.
// Pure, with no database or server code, so the editor runs it too, on what
// Any is typing.

// In the order the editor shows them.
export const TRANSLATION_FIELDS = ["title", "slug", "excerpt", "content"] as const;

export type TranslationField = (typeof TRANSLATION_FIELDS)[number];

export type TranslationReadiness = {
  ready: boolean;
  // What is missing, in TRANSLATION_FIELDS order: empty when ready.
  missing: TranslationField[];
};

type TranslationFields = {
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
};

// Ready means a title (not the placeholder a new draft starts with), a slug
// of its own (valid, and not the provisional one), an excerpt and some text.
export function translationReadiness({
  title,
  slug,
  excerpt,
  content,
}: TranslationFields): TranslationReadiness {
  const missing: TranslationField[] = [];

  const trimmedTitle = title.trim();
  if (trimmedTitle === "" || trimmedTitle === NEW_POST_TITLE) {
    missing.push("title");
  }
  if (!slugSchema.safeParse(slug).success || isProvisionalSlug(slug)) {
    missing.push("slug");
  }
  if (excerpt.trim() === "") {
    missing.push("excerpt");
  }
  if (isEmptyDoc(content)) {
    missing.push("content");
  }

  return { ready: missing.length === 0, missing };
}
