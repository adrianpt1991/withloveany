import * as z from "zod";
import { ALT_MAX_LENGTH, UPLOAD_PATHNAME_PATTERN } from "@/lib/media/upload-rules";
import { toValidationError, type ValidationError } from "./errors";

// Zod schemas for what the studio sends about an image. As in ./post.ts, the
// error messages are codes from ./errors, translated by the studio.

// The pathname the browser asks to upload to, before Vercel Blob adds its
// random suffix: "media/autumn-table.webp". uploadPathname() builds it.
export const uploadPathnameSchema = z.string().max(100).regex(UPLOAD_PATHNAME_PATTERN);

// An image's alt text, written once for every place the image appears.
// English is required. Spanish is optional: left empty, it is null, and the
// site uses the English one. Spaces around the text are dropped, so a text
// of only spaces counts as empty. The message for altTooLong repeats 200.
export const imageAltSchema = z.object({
  altEn: z
    .string({ error: "altRequired" })
    .trim()
    .min(1, { error: "altRequired" })
    .max(ALT_MAX_LENGTH, { error: "altTooLong" }),
  altEs: z
    .string()
    .trim()
    .max(ALT_MAX_LENGTH, { error: "altTooLong" })
    .optional()
    .transform((text) => text || null),
});

export type ImageAlt = z.infer<typeof imageAltSchema>;

// One error per alt field, shown next to it: the first, as in
// settingsErrors() (src/lib/studio/post-settings.ts).
export type ImageAltErrors = Partial<Record<keyof ImageAlt, ValidationError>>;

export function imageAltErrors(error: z.ZodError<ImageAlt>): ImageAltErrors {
  const { fieldErrors } = z.flattenError(error);
  const first = (messages: string[] | undefined) =>
    messages?.[0] === undefined ? undefined : toValidationError(messages[0]);

  return { altEn: first(fieldErrors.altEn), altEs: first(fieldErrors.altEs) };
}

// The largest id a media row can have: the top of a Postgres integer. A
// larger number would make the query fail instead of finding no image.
export const MAX_IMAGE_ID = 2_147_483_647;

// A media row's id. z.coerce reads it from a form field ("12") as well as
// from a number sent by a direct call.
export const imageIdSchema = z.coerce.number().int().min(1).max(MAX_IMAGE_ID);

// A percentage of the image, for its focal point: a whole number from 0 to
// 100, as the CHECK media_focal_point_in_range requires. No coerce: the
// editor sends numbers, so a text, even "50", is a tampered request.
const percentageSchema = z.number().int().min(0).max(100);

// An image's focal point, from the editor in its detail panel.
export const focalPointSchema = z.object({
  imageId: imageIdSchema,
  focalX: percentageSchema,
  focalY: percentageSchema,
});

// The URL of a file the browser has just uploaded. Only its shape: whether it
// belongs to the store is for the Server Action, which knows the store
// (isOwnBlobUrl in src/lib/media/upload-rules.ts).
export const uploadedUrlSchema = z.object({ url: z.string().max(500) });
