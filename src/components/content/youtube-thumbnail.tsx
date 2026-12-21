"use client";

import Image from "next/image";
import { useState } from "react";
import { youtubeThumbnailUrl } from "@/lib/content/youtube";

type YoutubeThumbnailProps = {
  videoId: string;
  // For next/image: how wide the thumbnail is shown.
  sizes: string;
};

// A YouTube video's thumbnail, filling its frame (a positioned parent, as
// next/image's fill needs). It asks for the HD one first. YouTube only makes
// that one for videos uploaded in HD, and answers 404 for the others: then
// it asks for the smaller one, which every video has.
//
// next/image downloads the thumbnail on this site's server and serves it
// from there (/_next/image), so the reader's browser does not contact
// YouTube to show it.
//
// Decorative (alt=""): whatever shows it says what it is.
export function YoutubeThumbnail({ videoId, sizes }: YoutubeThumbnailProps) {
  // The video whose HD thumbnail failed. Kept by id, not as a flag, so
  // another video (the editor can change it) starts from HD again.
  const [failedId, setFailedId] = useState<string | null>(null);
  const quality = failedId === videoId ? "hq" : "maxres";

  return (
    <Image
      src={youtubeThumbnailUrl(videoId, quality)}
      alt=""
      fill
      sizes={sizes}
      onError={() => setFailedId(videoId)}
      className="object-cover"
    />
  );
}
