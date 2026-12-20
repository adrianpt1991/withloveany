"use client";

import { ImageIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { ImagePickerDialog } from "@/components/studio/media/image-picker-dialog";
import { FocalImage } from "@/components/ui/focal-image";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import type { PostStatus } from "@/lib/content/types";
import { setPostCover, type SetPostCoverResult } from "@/lib/studio/post-actions";
import { altIn, type StudioImage } from "@/lib/studio/media-list";

type PostCoverFieldProps = {
  postId: string;
  status: PostStatus;
  // The saved cover, or null.
  cover: StudioImage | null;
};

// Keys of Studio.posts.settings.cover.errors: the action's, and "network"
// when it cannot be reached.
type CoverError = Extract<SetPostCoverResult, { error: string }>["error"] | "network";

// An article's cover, in its settings: the image, and the buttons to choose,
// change or remove it. Each choice is saved at once with the setPostCover
// Server Action; then the page renders again with the new cover.
//
// Only a draft can lose its cover: a scheduled or published article needs
// one, so it can be changed but not removed.
export function PostCoverField({ postId, status, cover }: PostCoverFieldProps) {
  const t = useTranslations("Studio.posts.settings.cover");
  const locale = useLocale();
  const { add } = useToastManager();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<CoverError | null>(null);
  // pending stays true from the call until the page has rendered again with
  // what the action changed: the old cover never flashes back.
  const [pending, startTransition] = useTransition();

  function save(mediaId: number | null) {
    setError(null);
    startTransition(async () => {
      let result: SetPostCoverResult;
      try {
        result = await setPostCover({ postId, mediaId });
      } catch {
        setError("network");
        return;
      }

      if ("error" in result) {
        setError(result.error);
      } else {
        add({ title: mediaId === null ? t("removed") : t("saved") });
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <p id="cover-label" className="text-sm font-medium">
        {t("label")}
      </p>

      <div aria-busy={pending || undefined} className={pending ? "opacity-60" : undefined}>
        {cover ? (
          <div className="relative aspect-[3/2] overflow-hidden rounded-lg bg-muted">
            <FocalImage
              src={cover.url}
              alt={altIn(cover, locale)}
              focalX={cover.focalX}
              focalY={cover.focalY}
              sizes="(min-width: 1024px) 320px, 100vw"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/2] flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-center">
            <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("empty")}</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => setPickerOpen(true)}
          disabled={pending}
          aria-describedby="cover-label"
        >
          {cover ? t("change") : t("choose")}
        </Button>
        {cover && status === "draft" && (
          <Button
            variant="ghost"
            onClick={() => save(null)}
            disabled={pending}
            aria-describedby="cover-label"
          >
            {t("remove")}
          </Button>
        )}
      </div>

      {status !== "draft" && <p className="text-sm text-muted-foreground">{t("requiredNote")}</p>}

      {/* Announced while the cover is saved, and its error after. */}
      <p role="status" className="sr-only">
        {pending ? t("pending") : ""}
      </p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${error}`)}
        </p>
      )}

      <ImagePickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        title={t("pickerTitle")}
        confirmLabel={t("pickerConfirm")}
        currentId={cover?.id}
        onSelect={(image) => {
          setPickerOpen(false);
          save(image.id);
        }}
      />
    </div>
  );
}
