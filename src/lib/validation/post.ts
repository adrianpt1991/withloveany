import * as z from "zod";
import { SEASONS } from "@/config/site";
import { routing } from "@/i18n/routing";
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
export const postTranslationSchema = z
  .object({
    postId: postIdSchema,
    locale: z.enum(routing.locales),
    // The status the editor opened the article with. The Server Action
    // checks it is still the article's: a draft that someone published in
    // the meantime must not take the editor's autosaves.
    status: z.enum(POST_STATUSES),
    // The translation's updated_at when the editor opened it or last saved
    // it: the Server Action only writes if the row still has this one.
    updatedAt: z.date(),
    title: z.string().trim().max(TITLE_MAX_LENGTH, { error: "titleTooLong" }),
    excerpt: z.string().trim().max(EXCERPT_MAX_LENGTH, { error: "excerptTooLong" }),
    content: richTextDocSchema,
  })
  // A draft may be saved half written, without a title or an excerpt. An
  // article on the site, or about to be, needs both.
  .superRefine((translation, ctx) => {
    if (translation.status === "draft") {
      return;
    }
    if (translation.title === "") {
      ctx.addIssue({ code: "custom", path: ["title"], message: "titleRequired" });
    }
    if (translation.excerpt === "") {
      ctx.addIssue({ code: "custom", path: ["excerpt"], message: "excerptRequired" });
    }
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
