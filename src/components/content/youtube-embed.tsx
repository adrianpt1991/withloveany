"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { YoutubeThumbnail } from "./youtube-thumbnail";

// A light YouTube embed (a "facade"). It starts as the video thumbnail with
// a play button and only loads YouTube's player, about a megabyte of
// scripts, once the reader presses play. Until then, the page makes no
// request to YouTube at all: the thumbnail comes from this site's server
// (youtube-thumbnail.tsx). The player is youtube-nocookie.com's, which sets
// no cookies until the video plays. The iframe fills the same 16:9 frame,
// so nothing jumps.
export function YoutubeEmbed({ videoId }: { videoId: string }) {
  const t = useTranslations("Article");
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative aspect-video bg-linen">
      {isPlaying ? (
        <iframe
          // rel=0: when the video ends, YouTube only suggests videos from the same channel.
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={t("videoTitle")}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <>
          {/* Decorative: the button already says what it does. */}
          <YoutubeThumbnail
            videoId={videoId}
            sizes="(min-width: 768px) 640px, calc(100vw - 40px)"
          />
          <button
            type="button"
            aria-label={t("playVideo")}
            onClick={() => setIsPlaying(true)}
            className="group absolute inset-0 flex items-center justify-center"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-ivory transition-transform group-hover:scale-105 md:size-18">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-0.5 size-5 fill-espresso">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        </>
      )}
    </div>
  );
}
