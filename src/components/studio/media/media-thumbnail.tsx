import { FocalImage } from "@/components/ui/focal-image";
import { siteConfig } from "@/config/site";
import { altIn, type StudioImage } from "@/lib/studio/media-list";
import { cn } from "@/lib/utils";

type MediaThumbnailProps = {
  image: StudioImage;
  // How wide the thumbnail is at each viewport width, for next/image: it
  // depends on the grid around it.
  sizes: string;
  className?: string;
};

// A square crop of an image around its focal point, as the site crops it,
// for the library's grid and the picker. Its alt is the image's, in the
// studio's language: the thumbnail names the link or the option it sits in.
//
// No hooks and no "use client": the library renders it on the server, and
// the picker, a Client Component, renders it in the browser.
export function MediaThumbnail({ image, sizes, className }: MediaThumbnailProps) {
  return (
    <div className={cn("relative aspect-square overflow-hidden bg-muted", className)}>
      <FocalImage
        src={image.url}
        alt={altIn(image, siteConfig.studioLocale)}
        focalX={image.focalX}
        focalY={image.focalY}
        sizes={sizes}
      />
    </div>
  );
}
