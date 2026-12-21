import { SLUG_MAX_LENGTH } from "@/lib/validation/slug";

// Turns a title into a slug that slugSchema accepts, or into "" when nothing
// is left: "Decoración de otoño" → "decoracion-de-otono". The studio proposes
// it as Any types an article's title. Pure, so the editor and the tests run it.
export function slugify(text: string): string {
  const slug = text
    // NFD splits a letter with an accent into the letter and the accent, a
    // separate "mark" character: "ó" becomes "o" + "´". The marks (\p{M})
    // are then removed, so "ó" → "o", "ñ" → "n", "ü" → "u".
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    // Apostrophes join a word instead of splitting it: "Any's" → "anys".
    .replace(/['’]/g, "")
    // Anything else that is not a letter or a digit (spaces, punctuation,
    // emoji…), in a row, becomes one hyphen.
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  if (slug.length <= SLUG_MAX_LENGTH) {
    return slug;
  }
  // Too long: cut at the last hyphen that fits, so no word is split. The
  // search starts at index SLUG_MAX_LENGTH, the first character past the
  // limit: a hyphen right there still leaves whole words before it.
  const end = slug.lastIndexOf("-", SLUG_MAX_LENGTH);
  return end > 0 ? slug.slice(0, end) : slug.slice(0, SLUG_MAX_LENGTH);
}
