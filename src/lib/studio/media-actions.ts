"use server";

import "server-only";
import { BlobNotFoundError, del, head } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { imageSize } from "image-size";
import { refresh } from "next/cache";
import { db } from "@/db";
import { media } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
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
  type ImageAltErrors,
  imageAltErrors,
  imageAltSchema,
  uploadedUrlSchema,
} from "@/lib/validation/media";

// The studio's Server Actions on images. As in post-actions.ts, anyone can
// call an exported function here with arguments of their choosing, so each
// one checks the role and validates what it receives. Every Blob call passes
// the read-write token explicitly (see getBlobReadWriteToken).

// A saved image, as the upload dialog hands it to whoever opened it.
export type UploadedImage = {
  id: number;
  url: string;
  width: number;
  height: number;
  altEn: string;
  altEs: string | null;
};

// What the dialog sends once the file is in Blob. The alt texts as typed:
// the action trims them.
export type SaveUploadedImageInput = {
  url: string;
  altEn: string;
  altEs: string;
};

export type SaveUploadedImageResult =
  | { image: UploadedImage }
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

  let image: UploadedImage;
  try {
    const file = await readUploadedImage(url, token);
    if (file === null) {
      await deleteOrphan(url, token);
      return { error: "invalidFile" };
    }

    [image] = await db
      .insert(media)
      .values({ url, ...file, ...alt.data, uploadedBy: user.id })
      .returning({
        id: media.id,
        url: media.url,
        width: media.width,
        height: media.height,
        altEn: media.altEn,
        altEs: media.altEs,
      });
  } catch (error) {
    console.error("Could not save an uploaded image:", error);
    await deleteOrphan(url, token);
    return { error: "saveFailed" };
  }

  // The pages the browser keeps for Back and Forward: the library (step 3.9)
  // shows the new image.
  refresh();
  return { image };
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
