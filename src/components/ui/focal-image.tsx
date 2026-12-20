import Image, { type ImageProps } from "next/image";
import { type FocalPoint, objectPosition } from "@/lib/media/focal-point";
import { cn } from "@/lib/utils";

type FocalImageProps = Omit<ImageProps, "fill" | "width" | "height" | "style"> & FocalPoint;

// An image cropped to fill its frame (object-fit: cover) around its focal
// point, for every image of the library shown in a frame of another shape:
// cards, covers, room tiles, and the studio's thumbnails. The frame must be
// position: relative and have a size, as for any next/image with fill.
//
// object-position with percentages lines up the same point of the image and
// of the frame: at "30% 60%", the point 30% across and 60% down the photo
// sits 30% across and 60% down the frame. So the focal point always stays in
// view, and it is centered only at 50%. At the default, 50% 50%, this crops
// exactly as object-cover alone.
//
// A style, not a class: the value comes from the data, and Tailwind only
// generates the classes it finds written in the code.
//
// No hooks and no "use client": it renders on the server, and in the
// browser inside Client Components.
export function FocalImage({ focalX, focalY, className, alt, ...props }: FocalImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      fill
      className={cn("object-cover", className)}
      style={{ objectPosition: objectPosition({ focalX, focalY }) }}
    />
  );
}
