import * as z from "zod";
import { SEASONS } from "@/config/site";
import { routing } from "@/i18n/routing";
import type { TranslationField } from "@/lib/content/translation-readiness";
import { POST_STATUSES } from "@/lib/content/types";
import { toValidationError, type ValidationError } from "./errors";
import { imageIdSchema } from "./media";
import { richTextDocSchema } from "./rich-text";
import { SLUG_PATTERN } from "./slug";

// Zod schemas for what the studio sends about an article. They check the
// shape of the input on the server: a form can be edited, or skipped with a
// direct request, so nothing that arrives from the browser is trusted.
// Their error messages are codes from ./errors, translated by the studio.

// A post's id, the uuid Postgres generates. Anything else would make
// Postgres fail ("invalid input syntax for type uuid") instead of finding no
// post.
export const postIdSchema = z.uuid();

// The form that deletes a draft: only the post's id.
export const deleteDraftSchema = z.object({ postId: postIdSchema });

// An article's cover: an image of the library, or null to remove it.
// Whether the image exists, and whether the article may go without a
// cover, is for the Server Action, which asks the database.
export const postCoverSchema = z.object({
  postId: postIdSchema,
  mediaId: imageIdSchema.nullable(),
});

// A room, category or tag key, such as "living-room". Keys look like slugs.
// Zod only checks that it looks like one: whether it exists is up to the
// Server Action, which looks it up in the taxonomy tables.
const termKeySchema = z.string({ error: "invalidOption" }).max(80).regex(SLUG_PATTERN);

// The settings form's checkboxes never send a key twice, and a repeated key
// would break the primary key of post_rooms or post_tags.
function isUnique(keys: string[]): boolean {
  return new Set(keys).size === keys.length;
}

// An article's settings: where it belongs on the site. The upper limits
// (there are 6 rooms today) stop a tampered request from sending thousands
// of keys to the database.
export const postSettingsSchema = z.object({
  // Seasons are fixed in the code, so Zod can check the exact value. null
  // means "all year".
  season: z.enum(SEASONS, { error: "invalidOption" }).nullable(),
  roomKeys: z
    .array(termKeySchema, { error: "invalidOption" })
    .min(1, { error: "roomsRequired" })
    .max(20)
    .refine(isUnique),
  categoryKey: z
    .string({ error: "invalidOption" })
    .min(1, { error: "categoryRequired" })
    .max(80)
    .regex(SLUG_PATTERN),
  tagKeys: z.array(termKeySchema, { error: "invalidOption" }).max(30).refine(isUnique).default([]),
});

export type PostSettings = z.infer<typeof postSettingsSchema>;

// The messages for titleTooLong and excerptTooLong repeat these numbers.
export const TITLE_MAX_LENGTH = 150;
export const EXCERPT_MAX_LENGTH = 300;

// One translation of an article, as its editor saves it. Spaces around the
// title and the excerpt are dropped.
//
// Any field may be empty: a translation can be saved half written. Whether
// it is ready for the site is translationReadiness()'s rule, which the
// Server Action applies (src/lib/content/translation-readiness.ts).
export const postTranslationSchema = z.object({
  postId: postIdSchema,
  locale: z.enum(routing.locales),
  // The status the editor opened the article with. The Server Action checks
  // it is still the article's: a draft that someone published in the
  // meantime must not take the editor's autosaves.
  status: z.enum(POST_STATUSES),
  // The translation's updated_at when the editor opened it or last saved it:
  // the Server Action only writes if the row still has this one.
  updatedAt: z.date(),
  title: z.string().trim().max(TITLE_MAX_LENGTH, { error: "titleTooLong" }),
  excerpt: z.string().trim().max(EXCERPT_MAX_LENGTH, { error: "excerptTooLong" }),
  content: richTextDocSchema,
});

export type PostTranslation = z.infer<typeof postTranslationSchema>;

// One error per field the editor shows: the first, as in settingsErrors()
// (src/lib/studio/post-settings.ts). Any problem in the content, which the
// editor cannot produce, is a single code: its messages are Zod's own.
export type PostTranslationErrors = Partial<
  Record<"title" | "excerpt" | "content", ValidationError>
>;

export function translationErrors(error: z.ZodError<PostTranslation>): PostTranslationErrors {
  const { fieldErrors } = z.flattenError(error);
  const first = (messages: string[] | undefined) =>
    messages?.[0] === undefined ? undefined : toValidationError(messages[0]);

  return {
    title: first(fieldErrors.title),
    excerpt: first(fieldErrors.excerpt),
    content: fieldErrors.content ? "contentInvalid" : undefined,
  };
}

// What a translation lacks to be ready (translationReadiness), as errors
// next to the editor's fields. The slug has no field there yet: an English
// version can only be published once it has its own slug, and no save
// changes it.
export function readinessErrors(missing: TranslationField[]): PostTranslationErrors {
  const errors: PostTranslationErrors = {};
  for (const field of missing) {
    if (field !== "slug") {
      errors[field] = REQUIRED_ERRORS[field];
    }
  }
  return errors;
}

const REQUIRED_ERRORS = {
  title: "titleRequired",
  excerpt: "excerptRequired",
  content: "contentRequired",
} as const satisfies Record<Exclude<TranslationField, "slug">, ValidationError>;

// A language an article can gain or lose: any but the default one. The
// English translation is created with the article and lasts as long as it.
const otherLocaleSchema = z
  .enum(routing.locales)
  .refine((locale) => locale !== routing.defaultLocale);

// "Añadir versión en español": empty, or a copy of the English translation's
// title, excerpt and text, to translate over.
export const addTranslationSchema = z.object({
  postId: postIdSchema,
  locale: otherLocaleSchema,
  source: z.enum(["blank", "copy"]),
});

export const deleteTranslationSchema = z.object({
  postId: postIdSchema,
  locale: otherLocaleSchema,
});
