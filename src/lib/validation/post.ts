import * as z from "zod";
import { SEASONS } from "@/config/site";
import { imageIdSchema } from "./media";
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
