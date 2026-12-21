import type { RichTextDoc } from "@/lib/content/types";

// What a new article starts with, before Any writes anything: an English
// translation with a placeholder title and slug, and no text. Pure code, so
// the tests can run it.

export const NEW_POST_TITLE = "Untitled";

// A Tiptap document with no blocks.
export function emptyDoc(): RichTextDoc {
  return { type: "doc", content: [] };
}

// A slug that is unique until Any chooses one: "untitled-" and the first 8
// characters of the post's id. They are random (32 bits), so two drafts
// sharing one is very unlikely; if it ever happens, the database's unique
// slug rejects the second draft and creating it again picks another id.
export function provisionalSlug(postId: string): string {
  return `untitled-${postId.slice(0, 8).toLowerCase()}`;
}

// Whether a slug is one of those placeholders: a translation keeps it until
// Any gives the article its own, and is not ready for the site until then.
// The migration drizzle/0007_publishing.sql repeats this pattern.
export function isProvisionalSlug(slug: string): boolean {
  return /^untitled-[0-9a-f]{8}$/.test(slug);
}
