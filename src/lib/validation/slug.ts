import * as z from "zod";

// One or more groups of lowercase letters and digits joined by single
// hyphens: "autumn-living-room". That rules out hyphens at either end or in a
// row, capitals, accents, spaces and underscores.
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// An article's slug in one locale, the last part of its URL. It checks what
// Any typed without fixing it (no trimming or lowercasing), so the URL is
// exactly the one on the screen. That no other article uses it in the same
// locale is up to the database: the unique (locale, slug) constraint.
// The messages for slugTooShort and slugTooLong repeat 3 and 80.
export const slugSchema = z
  .string({ error: "slugFormat" })
  .min(3, { error: "slugTooShort" })
  .max(80, { error: "slugTooLong" })
  .regex(SLUG_PATTERN);
