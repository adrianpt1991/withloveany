"use server";

import "server-only";
import { BlobNotFoundError, del, head } from "@vercel/blob";
import { and, eq, or } from "drizzle-orm";
import { imageSize } from "image-size";
import { refresh, updateTag } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { db } from "@/db";
import { media, posts, postTranslations, rooms } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { POSTS_TAG, postTag, TAXONOMY_TAG } from "@/lib/cache-tags";
import { getBlobReadWriteToken } from "@/lib/env";
import {
  blobStoreHostname,
  IMAGE_EXTENSIONS,
  type ImageType,
  isImageType,
  isOwnBlobUrl,
  MAX_UPLOAD_BYTES,
} from "@/lib/media/upload-rules";
import {
  focalPointSchema,
  type ImageAltErrors,
  imageAltErrors,
  imageAltSchema,
  imageIdSchema,
  uploadedUrlSchema,
} from "@/lib/validation/media";
import { setFlash } from "./flash-cookie";
import { containsImage, findImageUsages, STUDIO_IMAGE_COLUMNS } from "./media";
import { mediaListHref, parseMediaListParams, type StudioImage } from "./media-list";

// The studio's Server Actions on images. As in post-actions.ts, anyone can
// call an exported function here with arguments of their choosing, so each
// one checks the role and validates what it receives. Every Blob call passes
// the read-write token explicitly (see getBlobReadWriteToken).

// What the dialog sends once the file is in Blob. The alt texts as typed:
// the action trims them.
export type SaveUploadedImageInput = {
  url: string;
  altEn: string;
  altEs: string;
};

export type SaveUploadedImageResult =
  | { image: StudioImage }
  // Keys of Studio.media.upload.errors.
  | { error: "invalidFile" | "saveFailed" }
  // Next to each alt field.
  | { fieldErrors: ImageAltErrors };

// Saves the row of an image the browser has just uploaded to Blob (see
// src/app/api/studio/media/upload/route.ts). It trusts nothing the browser
// says about the file: Blob gives its size and type, and the file's own bytes
// give its format and its real width and height.
//
// Called from the dialog right after upload(), instead of the SDK's
// onUploadCompleted callback, which never reaches localhost. If the row
// cannot be saved, the file is deleted: no file stays in Blob without a row.
export async function saveUploadedImage(
  input: SaveUploadedImageInput,
): Promise<SaveUploadedImageResult> {
  const user = await requireRole("editor", "/studio/media");
  const token = getBlobReadWriteToken();

  // Only a file in this store's media folder. Anything else is refused and
  // left alone: it is not ours to delete.
  const sent = uploadedUrlSchema.safeParse(input);
  if (!sent.success || !isOwnBlobUrl(sent.data.url, blobStoreHostname(token))) {
    return { error: "invalidFile" };
  }
  const { url } = sent.data;

  // From here on the file is ours: every failure deletes it.
  const alt = imageAltSchema.safeParse(input);
  if (!alt.success) {
    await deleteOrphan(url, token);
    return { fieldErrors: imageAltErrors(alt.error) };
  }

  let image: StudioImage;
  try {
    const file = await readUploadedImage(url, token);
    if (file === null) {
      await deleteOrphan(url, token);
      return { error: "invalidFile" };
    }

    [image] = await db
      .insert(media)
      .values({ url, ...file, ...alt.data, uploadedBy: user.id })
      .returning(STUDIO_IMAGE_COLUMNS);
  } catch (error) {
    console.error("Could not save an uploaded image:", error);
    await deleteOrphan(url, token);
    return { error: "saveFailed" };
  }

  // The pages the browser keeps for Back and Forward: the library shows the
  // new image.
  refresh();
  return { image };
}

export type UpdateImageAltState = {
  // Next to each alt field.
  fieldErrors?: ImageAltErrors;
  // For the whole form: a key of Studio.media.detail.alt.errors.
  error?: "saveFailed" | "notFound";
  // Shows the "Textos guardados" toast.
  saved?: boolean;
} | null;

// Saves an image's alt texts, from the detail panel. They describe the image
// wherever it appears, so a published article that shows it, as its cover
// or in its text, changes on the site too.
export async function updateImageAlt(
  _previousState: UpdateImageAltState,
  formData: FormData,
): Promise<UpdateImageAltState> {
  await requireRole("editor", "/studio/media");

  const id = imageIdSchema.safeParse(formData.get("imageId"));
  if (!id.success) {
    return { error: "notFound" };
  }
  const alt = imageAltSchema.safeParse({
    altEn: formData.get("altEn") ?? undefined,
    altEs: formData.get("altEs") ?? undefined,
  });
  if (!alt.success) {
    return { fieldErrors: imageAltErrors(alt.error) };
  }

  let shownIn: string[];
  try {
    const [updated] = await db
      .update(media)
      .set(alt.data)
      .where(eq(media.id, id.data))
      .returning({ id: media.id });
    if (!updated) {
      return { error: "notFound" };
    }
    shownIn = await publishedArticleIds(id.data);
  } catch (error) {
    console.error("Could not save an image's alt text:", error);
    return { error: "saveFailed" };
  }

  // The alt is on the article's page, and a cover's on its cards in the
  // listings too. The rooms' photos are decorative (alt=""): nothing to do.
  expireArticles(shownIn);
  // The library and the article pages in the studio show the alt too.
  refresh();

  return { saved: true };
}

export type UpdateImageFocalPointInput = {
  imageId: number;
  focalX: number;
  focalY: number;
};

export type UpdateImageFocalPointResult =
  | { saved: true }
  // Keys of Studio.media.detail.focal.errors.
  | { error: "invalidPoint" | "notFound" | "saveFailed" };

// Saves an image's focal point, from the editor in its detail panel. Called
// with numbers, not from a form. Every crop of the image follows it: the
// covers of published articles and the room tiles change on the site too.
export async function updateImageFocalPoint(
  input: UpdateImageFocalPointInput,
): Promise<UpdateImageFocalPointResult> {
  await requireRole("editor", "/studio/media");

  const parsed = focalPointSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "invalidPoint" };
  }
  const { imageId, focalX, focalY } = parsed.data;

  let coverOf: string[];
  let roomPhoto: boolean;
  try {
    const [updated] = await db
      .update(media)
      .set({ focalX, focalY })
      .where(eq(media.id, imageId))
      .returning({ id: media.id });
    if (!updated) {
      return { error: "notFound" };
    }
    [coverOf, roomPhoto] = await Promise.all([
      publishedCoverIds(imageId),
      db.$count(rooms, eq(rooms.coverMediaId, imageId)).then((count) => count > 0),
    ]);
  } catch (error) {
    console.error("Could not save an image's focal point:", error);
    return { error: "saveFailed" };
  }

  expireArticles(coverOf);
  // A room's tile crops its photo, on the home page and the rooms page,
  // which are cached with the taxonomy.
  if (roomPhoto) {
    updateTag(TAXONOMY_TAG);
  }
  // The thumbnails in the library and the covers in the studio follow it.
  refresh();

  return { saved: true };
}

// The published articles whose cover is this image: the site shows it on
// their pages and cards. Drafts and scheduled articles are not on the site
// yet. Only covers are cropped, so only they follow the focal point.
async function publishedCoverIds(imageId: number): Promise<string[]> {
  const rows = await db
    .select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.coverMediaId, imageId), eq(posts.status, "published")));
  return rows.map((row) => row.id);
}

// The published articles that show this image: as their cover, or in the
// text of any of their translations.
async function publishedArticleIds(imageId: number): Promise<string[]> {
  const rows = await db
    .selectDistinct({ id: posts.id })
    .from(posts)
    .leftJoin(postTranslations, eq(postTranslations.postId, posts.id))
    .where(
      and(
        eq(posts.status, "published"),
        or(eq(posts.coverMediaId, imageId), containsImage(imageId)),
      ),
    );
  return rows.map((row) => row.id);
}

// Empties the cache entries of these articles' pages, and of the listings
// that show their cards, so the next visit reads the database again. Only
// inside a Server Action, where updateTag works.
function expireArticles(postIds: string[]): void {
  if (postIds.length === 0) {
    return;
  }
  updateTag(POSTS_TAG);
  for (const postId of postIds) {
    updateTag(postTag(postId));
  }
}

export type DeleteImageState = { error: "inUse" | "notFound" | "deleteFailed" } | null;

// Deletes an image that is used nowhere: its row, then its file in Blob.
// Then it goes back to the library, with the same search and the same
// number of images shown, and a notice.
//
// The row goes first. If the file cannot be deleted afterwards, it stays in
// the store unused, but no page links to it. The other way round, a failed
// row would leave pages linking to a deleted file.
export async function deleteImage(
  _previousState: DeleteImageState,
  formData: FormData,
): Promise<DeleteImageState> {
  await requireRole("editor", "/studio/media");

  // Where to go back. Only the search and the limit come from the form, and
  // the URL is rebuilt from them: a tampered form cannot send the browser
  // anywhere else.
  const { query, limit } = parseMediaListParams({
    q: formText(formData.get("q")),
    limit: formText(formData.get("limit")),
  });

  const id = imageIdSchema.safeParse(formData.get("imageId"));
  if (!id.success) {
    return { error: "notFound" };
  }

  let deleted: { url: string; pathname: string | null } | undefined;
  try {
    const [image] = await db.select({ url: media.url }).from(media).where(eq(media.id, id.data));
    if (!image) {
      return { error: "notFound" };
    }

    // The page only offers "Eliminar" for an image used nowhere; this
    // checks it again, as it is now.
    const usages = await findImageUsages(id.data);
    if (usages.length > 0) {
      return { error: "inUse" };
    }

    [deleted] = await db
      .delete(media)
      .where(eq(media.id, id.data))
      .returning({ url: media.url, pathname: media.pathname });
  } catch (error) {
    // Among others, an article that took the image as its cover after the
    // check: the foreign key (ON DELETE RESTRICT) refuses the delete.
    console.error("Could not delete an image:", error);
    return { error: "deleteFailed" };
  }

  if (!deleted) {
    return { error: "notFound" };
  }

  // A sample image has no pathname: its file is in /public, part of the
  // code, and stays.
  if (deleted.pathname !== null) {
    try {
      await del(deleted.url, { token: getBlobReadWriteToken() });
    } catch (error) {
      console.error("Could not delete an image's file from Blob:", error);
    }
  }

  await setFlash("imageDeleted");
  refresh();
  // replace: the closed panel leaves the history, so Back does not open it
  // again on an image that no longer exists.
  redirect(mediaListHref({ query, limit }), RedirectType.replace);
}

// A form field's text, or undefined for a missing field or a file.
function formText(value: FormDataEntryValue | null): string | undefined {
  return typeof value === "string" ? value : undefined;
}

type UploadedFile = {
  pathname: string;
  sizeBytes: number;
  mimeType: ImageType;
  width: number;
  height: number;
};

// What the store and the file itself say about an uploaded file, or null if
// it is missing, too large, or not really an image of an accepted format.
// Throws if the store cannot be reached.
//
// Not exported: in a "use server" file, only exported functions can be called
// from the browser.
async function readUploadedImage(url: string, token: string): Promise<UploadedFile | null> {
  let blob;
  try {
    blob = await head(url, { token });
  } catch (error) {
    if (error instanceof BlobNotFoundError) {
      return null;
    }
    throw error;
  }
  if (!isImageType(blob.contentType) || blob.size > MAX_UPLOAD_BYTES) {
    return null;
  }

  // The whole file: at most 10 MB, and usually under 2 MB once the browser
  // has shrunk it.
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Downloading the uploaded image failed with status ${response.status}.`);
  }
  let size;
  try {
    size = imageSize(new Uint8Array(await response.arrayBuffer()));
  } catch {
    // Not an image image-size can read.
    return null;
  }
  // The bytes must be the format the file claims: "webp" for image/webp.
  if (size.type !== IMAGE_EXTENSIONS[blob.contentType]) {
    return null;
  }

  // EXIF orientations 5 to 8 turn the image a quarter: browsers show it with
  // width and height swapped. Files from the dialog have no EXIF.
  const turned = size.orientation !== undefined && size.orientation >= 5;
  return {
    pathname: blob.pathname,
    sizeBytes: blob.size,
    mimeType: blob.contentType,
    width: turned ? size.height : size.width,
    height: turned ? size.width : size.height,
  };
}

// Deletes an uploaded file that has no row, so it does not stay in the store
// unused. If a row already has this URL (the same upload saved twice), the
// file belongs to it and stays. A failure is only logged: the user's error
// comes from what failed before.
async function deleteOrphan(url: string, token: string): Promise<void> {
  try {
    const rows = await db.$count(media, eq(media.url, url));
    if (rows === 0) {
      await del(url, { token });
    }
  } catch (error) {
    console.error("Could not delete an orphaned upload:", error);
  }
}
