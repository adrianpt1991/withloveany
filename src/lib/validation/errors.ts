// The codes the schemas in this folder use as error messages, instead of
// text: the schemas stay free of any language, and the studio shows each code
// translated, from Studio.validation.<code>. Zod's own English messages never
// reach the user.
export const VALIDATION_ERRORS = [
  // A season, room, category or tag that is malformed, repeated, one too
  // many, or that does not exist. The settings form cannot send any of
  // these: they come from a tampered request or a page left open while the
  // taxonomy changed.
  "invalidOption",
  "roomsRequired",
  "categoryRequired",
  "slugTooShort",
  "slugTooLong",
  "slugFormat",
  // An article's slug: the provisional one where the English version of a
  // published or scheduled article needs its own, one that another article
  // uses in the same language, or a change to one already on the site.
  "slugRequired",
  "slugTaken",
  "slugLocked",
  // A room's, category's or tag's key or slug that another term of its kind
  // already uses (in the slug's language).
  "keyTaken",
  "termSlugTaken",
  // A room's, category's or tag's name: missing (in English, or in Spanish
  // for rooms and categories, or next to a Spanish slug), or too long.
  "nameRequired",
  "nameTooLong",
  "altRequired",
  "altTooLong",
  // A translation's fields: too long, or missing from the English version
  // of an article that is published or scheduled, which must stay ready
  // (src/lib/content/translation-readiness.ts).
  "titleRequired",
  "titleTooLong",
  "excerptRequired",
  "excerptTooLong",
  "contentRequired",
  // Content the editor cannot produce: from a tampered request, or a bug.
  "contentInvalid",
  // An image in the text that the library no longer has.
  "imageMissing",
  // The site settings: the season's year out of range, a social link that
  // is not a full https address or not a profile on its platform, and a
  // featured video that is not a YouTube address.
  "yearInvalid",
  "urlInvalid",
  "urlWrongSite",
  "videoUrlInvalid",
  // A season's color: not #rrggbb, or an accent too light to be read as text
  // (src/lib/content/contrast.ts).
  "colorInvalid",
  "colorTooLight",
] as const;

export type ValidationError = (typeof VALIDATION_ERRORS)[number];

// The code in a Zod error message. Every message of the schemas here is a
// code (their tests check it); anything else would be Zod's own English
// text, which the studio never shows: it becomes the generic code.
export function toValidationError(message: string): ValidationError {
  return VALIDATION_ERRORS.find((code) => code === message) ?? "invalidOption";
}
