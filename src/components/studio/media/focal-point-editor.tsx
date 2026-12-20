"use client";

import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { type KeyboardEvent, type PointerEvent, useState, useTransition } from "react";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import { FocalImage } from "@/components/ui/focal-image";
import { CENTER, type FocalPoint, movePoint, pointAt } from "@/lib/media/focal-point";
import {
  updateImageFocalPoint,
  type UpdateImageFocalPointResult,
} from "@/lib/studio/media-actions";
import type { StudioImage } from "@/lib/studio/media-list";
import { cn } from "@/lib/utils";

// The box with the whole image is at most this tall (in rem), so a portrait
// photo does not fill the panel.
const MAX_HEIGHT_REM = 18;

// The crops the site uses, previewed side by side in three equal columns.
// They share one `sizes`, so next/image serves the three of them one file.
const PREVIEWS = [
  { key: "horizontal", frame: "aspect-video" },
  { key: "vertical", frame: "aspect-[4/5]" },
  { key: "square", frame: "aspect-square" },
] as const;
const PREVIEW_SIZES = "(min-width: 640px) 136px, 30vw";

// Keys of Studio.media.detail.focal.errors: the action's, and "network" when
// it cannot be reached.
type FocalError = Extract<UpdateImageFocalPointResult, { error: string }>["error"] | "network";

// The focal point of an image, in its detail panel: the whole image with a
// marker, placed with a click, a drag or the arrow keys, and the site's
// crops changing as it moves. Nothing is saved until "Guardar punto".
export function FocalPointEditor({ image }: { image: StudioImage }) {
  const t = useTranslations("Studio.media.detail.focal");
  const format = useFormatter();
  const { add } = useToastManager();
  const [point, setPoint] = useState<FocalPoint>({ focalX: image.focalX, focalY: image.focalY });
  const [error, setError] = useState<FocalError | null>(null);
  const [pending, startTransition] = useTransition();

  // After a save the page renders again with the new point, and the button
  // turns off.
  const changed = point.focalX !== image.focalX || point.focalY !== image.focalY;
  const centered = point.focalX === CENTER.focalX && point.focalY === CENTER.focalY;

  // The point under the pointer. getBoundingClientRect gives the box's
  // position and size on screen, in the same pixels as clientX and clientY.
  function placeAt(event: PointerEvent<HTMLDivElement>) {
    setPoint(pointAt(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect()));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Only the main button: a right click opens the browser's menu.
    if (event.button !== 0) {
      return;
    }
    // From now on the box receives every move of this pointer, even outside
    // it, until it is released: a drag can go past the edge and the point
    // stops at it.
    event.currentTarget.setPointerCapture(event.pointerId);
    placeAt(event);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    // Only while pressed: the capture lasts until the pointer is released.
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      placeAt(event);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moved = movePoint(point, event.key, event.shiftKey);
    if (moved) {
      // The arrow keys would also scroll the panel.
      event.preventDefault();
      setPoint(moved);
    }
  }

  function save() {
    setError(null);
    startTransition(async () => {
      let result: UpdateImageFocalPointResult;
      try {
        result = await updateImageFocalPoint({ imageId: image.id, ...point });
      } catch {
        setError("network");
        return;
      }

      if ("error" in result) {
        setError(result.error);
      } else {
        add({ title: t("saved") });
      }
    });
  }

  const percent = (value: number) => format.number(value / 100, { style: "percent" });

  return (
    <section aria-labelledby="focal-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 id="focal-title" className="text-base">
          {t("title")}
        </h3>
        <p id="focal-description" className="text-sm text-muted-foreground">
          {t("description")} {t("keyboardHint")}
        </p>
      </div>

      {/* A slider over two axes. ARIA has no such role, so it is a slider
          whose value text says both, as 2D color pickers do. Its box has
          the image's own proportions: nothing is cropped, so a percentage
          of the box is a percentage of the image. Its width keeps its
          height under MAX_HEIGHT_REM. touch-none: on a phone, a drag moves
          the point instead of scrolling. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={t("label")}
        aria-describedby="focal-description"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={point.focalX}
        aria-valuetext={t("valueText", { x: percent(point.focalX), y: percent(point.focalY) })}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
        className="relative mx-auto cursor-crosshair touch-none overflow-hidden rounded-lg bg-muted outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50"
        style={{
          aspectRatio: `${image.width} / ${image.height}`,
          width: `min(100%, ${(MAX_HEIGHT_REM * image.width) / image.height}rem)`,
        }}
      >
        {/* alt="": a slider's contents are not read out. The alt texts are
            further down the panel, in their form. draggable={false}: the
            browser would drag the picture away instead of the point. */}
        <Image
          src={image.url}
          alt=""
          fill
          sizes="(min-width: 640px) 416px, 100vw"
          draggable={false}
          className="pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary/70"
          style={{ left: `${point.focalX}%`, top: `${point.focalY}%` }}
        />
      </div>

      {/* The crops as they move. Only for the eyes: a screen reader hears
          the point's position from the slider. */}
      <div aria-hidden="true" className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t("previews")}</p>
        <div className="grid grid-cols-3 items-start gap-3">
          {PREVIEWS.map(({ key, frame }) => (
            <figure key={key} className="flex flex-col gap-1">
              <div className={cn("relative w-full overflow-hidden rounded-md bg-muted", frame)}>
                <FocalImage
                  src={image.url}
                  alt=""
                  focalX={point.focalX}
                  focalY={point.focalY}
                  sizes={PREVIEW_SIZES}
                />
              </div>
              <figcaption className="text-xs">
                <span className="font-medium">{t(key)}</span>
                <br />
                <span className="text-muted-foreground">{t(`${key}Hint`)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={pending || !changed}>
          {pending ? t("pending") : t("save")}
        </Button>
        {/* Back to the middle, not saved until "Guardar punto". */}
        <Button variant="outline" onClick={() => setPoint(CENTER)} disabled={pending || centered}>
          {t("center")}
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${error}`)}
        </p>
      )}
    </section>
  );
}
