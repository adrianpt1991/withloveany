import Link from "next/link";
import { type MediaListParams, mediaListHref, type StudioImage } from "@/lib/studio/media-list";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";

// How wide a thumbnail is in the grid below: two columns on phones, then
// three, four and six, inside the studio's frame (at most 72rem, with the
// sidebar from 1024 px).
const THUMBNAIL_SIZES =
  "(min-width: 1280px) 180px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw";

type MediaGridProps = {
  images: StudioImage[];
  // The library's URL as it is, to keep the search and the limit when an
  // image opens.
  params: MediaListParams;
};

// The library's thumbnails, newest first. Each one links to the same page
// with ?image=<id>, which opens its detail panel: the open image lives in
// the URL, so it survives a reload and Back closes it.
//
// scroll={false}: opening the panel does not jump to the top of the page.
// prefetch={false}: no request for each panel before it is opened.
export function MediaGrid({ images, params }: MediaGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
      {images.map((image) => {
        const open = image.id === params.imageId;
        return (
          <li key={image.id}>
            <Link
              href={mediaListHref({ ...params, imageId: image.id })}
              scroll={false}
              prefetch={false}
              aria-current={open ? "true" : undefined}
              className={cn(
                "block overflow-hidden rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                open && "ring-2 ring-primary",
              )}
            >
              <MediaThumbnail
                image={image}
                sizes={THUMBNAIL_SIZES}
                className="transition-opacity hover:opacity-85"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
