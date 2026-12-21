import * as z from "zod";
import { SEASONS } from "@/config/site";
import { routing } from "@/i18n/routing";
import type { TranslationField } from "@/lib/content/translation-readiness";
import { POST_STATUSES } from "@/lib/content/types";
import { toValidationError, type ValidationError } from "./errors";
import { imageIdSchema } from "./media";
import { richTextDocSchema } from "./rich-text";
import { SLUG_PATTERN, slugSchema } from "./slug";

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
// They also bound the SEO title and description.
export const TITLE_MAX_LENGTH = 150;
export const EXCERPT_MAX_LENGTH = 300;

// What search engines show before they cut the text with "…", roughly: the
// editor's counters warn past these, without stopping the save.
export const SEO_TITLE_RECOMMENDED_LENGTH = 60;
export const SEO_DESCRIPTION_RECOMMENDED_LENGTH = 160;

// An optional text, such as the SEO title: trimmed, and null when empty, so
// the site falls back to the title or the excerpt (seoTitle ?? title).
function optionalText(maxLength: number, error: ValidationError) {
  return z
    .string()
    .trim()
    .max(maxLength, { error })
    .transform((value) => value || null);
}

// One translation of an article, as its editor saves it. Spaces around the
// texts are dropped.
//
// Any field may be empty but the slug: a translation can be saved half
// written. Whether it is ready for the site is translationReadiness()'s
// rule, which the Server Action applies
// (src/lib/content/translation-readiness.ts), along with what needs the
// database: that no other article uses the slug, and that a slug already on
// the site does not change.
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
  // The editor sends one, even for a new draft: the provisional slug, until
  // Any gives the article a title.
  slug: slugSchema,
  excerpt: z.string().trim().max(EXCERPT_MAX_LENGTH, { error: "excerptTooLong" }),
  content: richTextDocSchema,
  seoTitle: optionalText(TITLE_MAX_LENGTH, "titleTooLong"),
  seoDescription: optionalText(EXCERPT_MAX_LENGTH, "excerptTooLong"),
});

export type PostTranslation = z.infer<typeof postTranslationSchema>;

// One error per field the editor shows: the first, as in settingsErrors()
// (src/lib/studio/post-settings.ts). Any problem in the content, which the
// editor cannot produce, is a single code: its messages are Zod's own.
export type PostTranslationErrors = Partial<
  Record<"title" | "slug" | "excerpt" | "content" | "seoTitle" | "seoDescription", ValidationError>
>;

export function translationErrors(error: z.ZodError<PostTranslation>): PostTranslationErrors {
  const { fieldErrors } = z.flattenError(error);
  const first = (messages: string[] | undefined) =>
    messages?.[0] === undefined ? undefined : toValidationError(messages[0]);

  return {
    title: first(fieldErrors.title),
    slug: first(fieldErrors.slug),
    excerpt: first(fieldErrors.excerpt),
    content: fieldErrors.content ? "contentInvalid" : undefined,
    seoTitle: first(fieldErrors.seoTitle),
    seoDescription: first(fieldErrors.seoDescription),
  };
}

// What a translation lacks to be ready (translationReadiness), as errors
// next to the editor's fields.
export function readinessErrors(missing: TranslationField[]): PostTranslationErrors {
  return Object.fromEntries(missing.map((field) => [field, REQUIRED_ERRORS[field]]));
}

const REQUIRED_ERRORS = {
  title: "titleRequired",
  // A valid slug can only be missing by being the provisional one.
  slug: "slugRequired",
  excerpt: "excerptRequired",
  content: "contentRequired",
} as const satisfies Record<TranslationField, ValidationError>;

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

// The statuses an article can be published or scheduled from.
const unpublishedStatusSchema = z.enum(["draft", "scheduled"]);

// "Publicar" on a draft, "Publicar ahora" on a scheduled article: the
// article, and the status its page showed. The action only publishes it
// from that status: a page left open must not publish an article that
// someone has changed in another tab since.
export const publishPostSchema = z.object({
  postId: postIdSchema,
  expectedStatus: unpublishedStatusSchema,
});

// "Programar" on a draft, "Cambiar fecha" on a scheduled article: as above,
// and the day, from an <input type="date">. Zod checks it is a real day
// ("2026-02-30" is not); whether it is late enough is for the action, which
// knows what day it is.
export const schedulePostSchema = z.object({
  postId: postIdSchema,
  expectedStatus: unpublishedStatusSchema,
  day: z.iso.date(),
});

export const unpublishPostSchema = z.object({ postId: postIdSchema });

export const cancelScheduleSchema = z.object({ postId: postIdSchema });
