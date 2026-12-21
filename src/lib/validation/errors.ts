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
  "altRequired",
  "altTooLong",
  // An article's title and excerpt: required once it is not a draft.
  "titleRequired",
  "titleTooLong",
  "excerptRequired",
  "excerptTooLong",
  // Content the editor cannot produce: from a tampered request, or a bug.
  "contentInvalid",
  // An image in the text that the library no longer has.
  "imageMissing",
] as const;

export type ValidationError = (typeof VALIDATION_ERRORS)[number];

// The code in a Zod error message. Every message of the schemas here is a
// code (their tests check it); anything else would be Zod's own English
// text, which the studio never shows: it becomes the generic code.
export function toValidationError(message: string): ValidationError {
  return VALIDATION_ERRORS.find((code) => code === message) ?? "invalidOption";
}
