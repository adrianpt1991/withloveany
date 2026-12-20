import {
  ENCODE_QUALITY,
  fitWithin,
  type ImageType,
  MAX_IMAGE_SIDE,
} from "@/lib/media/upload-rules";

// Shrinks and re-encodes an image in the browser, before it is uploaded. Only
// the upload dialog uses it: it needs the DOM (createImageBitmap, <canvas>).
//
// The new file holds only pixels. A canvas encoder writes a fresh file from
// what was drawn, and copies none of the original's metadata: no EXIF, so no
// GPS position, camera, date or thumbnail. That is why every image is
// re-encoded, even one that is already small enough.

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  type: Extract<ImageType, "image/webp" | "image/jpeg">;
};

// Thrown when the browser cannot decode the file: damaged, or not really an
// image of the format its type claims.
export class UnreadableImageError extends Error {}

// The brand's ivory (--color-ivory in globals.css), behind the transparent
// parts of an image encoded as JPEG, which has no transparency.
const JPEG_BACKGROUND = "#f8f4ee";

export async function prepareImage(file: File): Promise<PreparedImage> {
  let bitmap: ImageBitmap;
  try {
    // "from-image" turns the pixels as the EXIF orientation says, so a photo
    // taken in portrait stays upright once the EXIF is gone.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UnreadableImageError();
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_IMAGE_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  try {
    const webp = await encode(canvas, bitmap, "image/webp");
    // A browser that cannot write WebP returns a PNG instead: JPEG then.
    if (webp.type === "image/webp") {
      return { blob: webp, width, height, type: "image/webp" };
    }
    const jpeg = await encode(canvas, bitmap, "image/jpeg");
    return { blob: jpeg, width, height, type: "image/jpeg" };
  } finally {
    // Frees the decoded image, which can take a hundred megabytes.
    bitmap.close();
  }
}

// Draws the bitmap at the canvas's size and encodes it. toBlob takes a
// callback: the Promise wraps it, so the caller can await it.
function encode(
  canvas: HTMLCanvasElement,
  bitmap: ImageBitmap,
  type: PreparedImage["type"],
): Promise<Blob> {
  const context = canvas.getContext("2d");
  if (!context) {
    return Promise.reject(new UnreadableImageError());
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  if (type === "image/jpeg") {
    context.fillStyle = JPEG_BACKGROUND;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new UnreadableImageError())),
      type,
      ENCODE_QUALITY,
    );
  });
}
