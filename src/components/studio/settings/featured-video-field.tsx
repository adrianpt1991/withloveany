"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { YoutubeThumbnail } from "@/components/content/youtube-thumbnail";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import { parseYoutubeUrl } from "@/lib/content/youtube";
import type { ValidationError } from "@/lib/validation/errors";

type FeaturedVideoFieldProps = {
  id: string;
  // The saved video's address, or what the form last sent.
  defaultUrl: string;
  error?: ValidationError;
};

// The home page's video: any address YouTube gives, with a preview of its
// thumbnail as soon as the address is one. The action reads the id from it
// again, with the same parser: the preview only helps, it decides nothing.
//
// Controlled, unlike the form's other fields: the preview follows each key
// stroke. React leaves a controlled field as it is after an action, so what
// is on screen stays.
export function FeaturedVideoField({ id, defaultUrl, error }: FeaturedVideoFieldProps) {
  const t = useTranslations("Studio.siteSettings.video");
  const [url, setUrl] = useState(defaultUrl);
  const videoId = parseYoutubeUrl(url);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {t("label")}
        </label>
        {/* Text, not type="url": the browser would reject addresses without
            https://, which YouTube's own links may lack. inputMode still
            shows the URL keyboard on phones. */}
        <Input
          id={id}
          name="featuredVideoUrl"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={[`${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")}
        />
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {t("hint")}
        </p>
        <FieldError id={`${id}-error`} error={error} />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t("preview")}</p>
        <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-lg bg-muted">
          {videoId ? (
            <YoutubeThumbnail videoId={videoId} sizes="384px" />
          ) : (
            <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
              {t("empty")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
