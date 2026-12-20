import type { NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { getStudioImages } from "@/lib/studio/media";
import { MEDIA_PAGE_SIZE, type PickerPage, parsePickerParams } from "@/lib/studio/media-list";

// One page of the image library, as JSON, for the image picker: a Client
// Component that searches and loads more without leaving the article's page.
// ?q=vase&offset=24 skips the 24 images the picker already shows.
//
// A route handler, not a Server Action: Next.js sends Server Actions one at
// a time, for changes. Reading through them would queue each page behind
// any other action in flight.
//
// The proxy skips /api, so the route checks the role itself, as the upload
// route does. Nothing is cached: the session makes each request its own.
export async function GET(request: NextRequest): Promise<Response> {
  await requireRole("editor", "/studio/media");

  const { query, offset } = parsePickerParams(request.nextUrl.searchParams);
  const { images, total } = await getStudioImages({ query, offset, limit: MEDIA_PAGE_SIZE });

  const page: PickerPage = { images, hasMore: offset + images.length < total };
  return Response.json(page);
}
