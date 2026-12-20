import { type HandleUploadBody, handleUpload } from "@vercel/blob/client";
import { requireRole } from "@/lib/auth/session";
import { getBlobReadWriteToken } from "@/lib/env";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/media/upload-rules";
import { uploadPathnameSchema } from "@/lib/validation/media";

// Grants the browser a temporary permission (a client token) to upload one
// image straight to Vercel Blob: upload() in the upload dialog calls this
// route first, then sends the file to Blob, not to this server. The token is
// signed with the store's read-write token, which never leaves the server,
// and it only allows what onBeforeGenerateToken returns: one pathname, these
// formats, this size, for five minutes.
//
// The proxy skips /api, so the route checks the role itself. Without a
// session, requireRole redirects to the sign-in page; with a lower role, it
// answers 404. Either way the browser gets no token, and the upload fails.
//
// No onUploadCompleted: Vercel Blob would call this route back once the file
// is stored, but it cannot reach localhost, and the dialog needs the saved
// image at once. The dialog calls the saveUploadedImage Server Action instead.
export async function POST(request: Request): Promise<Response> {
  // Outside the try: redirect() and notFound() work by throwing.
  await requireRole("editor", "/studio/media");

  try {
    const body = (await request.json()) as HandleUploadBody;
    // The only event this route answers. "blob.upload-completed" is the
    // callback, which no token asks for.
    if (body.type !== "blob.generate-client-token") {
      return Response.json({ error: "Unsupported event." }, { status: 400 });
    }

    const result = await handleUpload({
      body,
      request,
      // Explicit, so the SDK never looks for another credential.
      token: getBlobReadWriteToken(),
      onBeforeGenerateToken: async (pathname) => {
        if (!uploadPathnameSchema.safeParse(pathname).success) {
          throw new Error("Invalid upload pathname.");
        }
        return {
          allowedContentTypes: [...IMAGE_TYPES],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          // "media/vase.webp" becomes "media/vase-x8Kq2Lm….webp": two images
          // with the same name never replace each other.
          addRandomSuffix: true,
          allowOverwrite: false,
          // The SDK's default is an hour; the upload starts at once.
          validUntil: Date.now() + 5 * 60 * 1000,
        };
      },
    });
    return Response.json(result);
  } catch (error) {
    // The details go to the server's log; the browser only learns that the
    // upload was refused.
    console.error("Could not grant an image upload:", error);
    return Response.json({ error: "Upload refused." }, { status: 400 });
  }
}
