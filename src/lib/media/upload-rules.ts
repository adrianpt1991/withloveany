// The rules of an image upload, shared by the browser (the upload dialog and
// prepare-image.ts), the route that grants the upload
// (src/app/api/studio/media/upload/route.ts) and the Server Action that saves
// the image (src/lib/studio/media-actions.ts). Pure code with no imports: the
// browser, the server and the tests all use it.

// The formats the library takes. The browser re-encodes every image as WebP,
// or JPEG where it cannot write WebP; PNG is accepted, never produced.
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ImageType = (typeof IMAGE_TYPES)[number];

export function isImageType(value: string): value is ImageType {
  return IMAGE_TYPES.includes(value as ImageType);
}

// The file extension of each format, also the format names that image-size
// reports.
export const IMAGE_EXTENSIONS: Record<ImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// 10 MB, for the file Any chooses and for the file uploaded.
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

// The browser shrinks every image to at most this size on its longest side,
// and encodes it at this quality (from 0 to 1).
export const MAX_IMAGE_SIDE = 2400;
export const ENCODE_QUALITY = 0.85;

// The longest alt text, in characters, in each language.
export const ALT_MAX_LENGTH = 200;

// Every upload goes into this folder of the store: next.config.ts lets
// next/image load images from it only.
export const MEDIA_FOLDER = "media";

// The pathname the browser asks to upload to: lowercase words joined by
// hyphens, and the extension of a format, e.g. "media/autumn-table.webp".
export const UPLOAD_PATHNAME_PATTERN = /^media\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|png|webp)$/;

// The path of an uploaded file in its URL. Vercel Blob adds a random suffix,
// with capitals, before the extension: "/media/autumn-table-x8Kq2Lm.webp".
const UPLOADED_PATH_PATTERN = /^\/media\/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\.(?:jpg|png|webp)$/;

// The size of an image shrunk to fit within max × max, keeping its
// proportions. A smaller image keeps its size: it is never enlarged.
export function fitWithin(
  width: number,
  height: number,
  max: number,
): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

// The pathname to upload a file to, from its original name and the format it
// was encoded in: "Mesa de Otoño (2).JPG" as WebP becomes
// "media/mesa-de-otono-2.webp". A name with nothing usable becomes "image".
export function uploadPathname(fileName: string, type: ImageType): string {
  const name = fileName
    // The original extension: the format may have changed.
    .replace(/\.[^.]*$/, "")
    // "ñ" → "n" + "◌̃", then the accent is dropped.
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    // The cut may end on a hyphen.
    .replace(/-+$/, "");

  return `${MEDIA_FOLDER}/${name || "image"}.${IMAGE_EXTENSIONS[type]}`;
}

// The public hostname of the store a read-write token belongs to, by the same
// rule as the Vercel Blob SDK: the token is "vercel_blob_rw_<storeId>_<secret>",
// and the store serves its public files from
// "<storeId>.public.blob.vercel-storage.com". In lowercase, as URL hostnames
// are. The error never includes the token.
export function blobStoreHostname(readWriteToken: string): string {
  const storeId = readWriteToken.split("_")[3];
  if (!storeId) {
    throw new Error("The Vercel Blob token does not contain a store ID.");
  }
  return `${storeId}.public.blob.vercel-storage.com`.toLowerCase();
}

// Whether a URL points to an uploaded file in the media folder of the store
// at `hostname`: https, that host exactly, no port, user, query or fragment.
export function isOwnBlobUrl(value: string, hostname: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    url.hostname === hostname &&
    url.port === "" &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === "" &&
    UPLOADED_PATH_PATTERN.test(url.pathname)
  );
}
