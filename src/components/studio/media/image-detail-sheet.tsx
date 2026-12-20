"use client";

import { CopyIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/studio/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/studio/ui/sheet";
import { useToastManager } from "@/components/studio/ui/toast";
import {
  altIn,
  formatName,
  type ImageUsage,
  type StudioImageDetail,
} from "@/lib/studio/media-list";
import { DeleteImageButton } from "./delete-image-button";
import { ImageAltForm } from "./image-alt-form";

const KILOBYTE = 1024;
const MEGABYTE = 1024 * 1024;

type ImageDetailSheetProps = {
  image: StudioImageDetail;
  // The library without ?image=: where closing the panel goes.
  closeHref: string;
  // The library's search and limit, to come back to the same list after a
  // delete.
  query?: string;
  limit: number;
  // When the page was rendered, for "hace 3 días": the same on the server
  // and in the browser.
  now: Date;
};

// The detail panel of an image, at the right of the library: the image, its
// file, its alt texts, where it is used, and "Eliminar". The page renders it
// while the URL has ?image=<id>.
//
// It opens at once. Closing it (Escape, a click outside, ×) first plays the
// closing animation; then onOpenChangeComplete takes ?image= out of the URL,
// and the page renders without the panel. replace: closing it does not add
// a step to the history.
export function ImageDetailSheet({ image, closeHref, query, limit, now }: ImageDetailSheetProps) {
  const t = useTranslations("Studio.media.detail");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const { add } = useToastManager();
  const [open, setOpen] = useState(true);

  const weight =
    image.sizeBytes >= MEGABYTE
      ? t("weightMegabytes", {
          size: format.number(image.sizeBytes / MEGABYTE, { maximumFractionDigits: 1 }),
        })
      : t("weightKilobytes", {
          size: format.number(Math.max(1, Math.round(image.sizeBytes / KILOBYTE))),
        });

  async function copyUrl() {
    // The sample images have a URL relative to the site: copied whole, it
    // works when pasted anywhere.
    const url = new URL(image.url, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      add({ title: t("copied") });
    } catch {
      // No clipboard (an insecure page) or no permission.
      add({ title: t("copyFailed") });
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) {
          router.replace(closeHref, { scroll: false });
        }
      }}
    >
      <SheetContent
        closeLabel={t("close")}
        className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="pr-12">
          <SheetTitle>{t("title")}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 pb-6">
          {/* Whole, not cropped: the panel shows what was uploaded. */}
          <Image
            src={image.url}
            alt={altIn(image, locale)}
            width={image.width}
            height={image.height}
            sizes="(min-width: 640px) 416px, 100vw"
            className="h-auto max-h-72 w-full rounded-lg bg-muted object-contain"
          />

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
            <dt className="text-muted-foreground">{t("dimensions")}</dt>
            <dd className="tabular-nums">
              {t("dimensionsValue", { width: image.width, height: image.height })}
            </dd>
            <dt className="text-muted-foreground">{t("weight")}</dt>
            <dd className="tabular-nums">{weight}</dd>
            <dt className="text-muted-foreground">{t("format")}</dt>
            <dd>{formatName(image.mimeType)}</dd>
            <dt className="text-muted-foreground">{t("uploaded")}</dt>
            <dd>
              {/* Relative, as in the rest of the studio: it does not depend
                  on the server's time zone. */}
              <time dateTime={image.createdAt.toISOString()}>
                {format.relativeTime(image.createdAt, now)}
              </time>
            </dd>
          </dl>

          <Button variant="outline" onClick={copyUrl} className="self-start">
            <CopyIcon aria-hidden="true" />
            {t("copyUrl")}
          </Button>

          <section aria-labelledby="image-alt-title" className="flex flex-col gap-4">
            <h3 id="image-alt-title" className="text-base">
              {t("alt.title")}
            </h3>
            <ImageAltForm
              image={image}
              usedInContent={image.usages.some((usage) => usage.kind === "content")}
            />
          </section>

          <section aria-labelledby="image-usage-title" className="flex flex-col gap-2">
            <h3 id="image-usage-title" className="text-base">
              {t("usage.title")}
            </h3>
            {image.usages.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("usage.none")}</p>
            ) : (
              <ul className="flex list-disc flex-col gap-1 pl-4 text-sm">
                {image.usages.map((usage) => (
                  <li key={usageKey(usage)}>
                    <UsageText usage={usage} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <DeleteImageButton
            imageId={image.id}
            inUse={image.usages.length > 0}
            query={query}
            limit={limit}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

// One place where the image appears. An article links to its page in the
// studio, where its cover can be changed.
function UsageText({ usage }: { usage: ImageUsage }) {
  const t = useTranslations("Studio.media.detail.usage");
  const format = useFormatter();

  if (usage.kind === "room") {
    return t("room", { name: usage.name });
  }

  const title = usage.title ?? t("untitled");
  const text =
    usage.kind === "cover"
      ? t("cover", { title })
      : t("content", {
          title,
          locales: format.list(usage.locales.map((locale) => locale.toUpperCase())),
        });

  return (
    <Link href={`/studio/posts/${usage.postId}`} className="underline-offset-4 hover:underline">
      {text}
    </Link>
  );
}

function usageKey(usage: ImageUsage): string {
  return usage.kind === "room" ? `room:${usage.name}` : `${usage.kind}:${usage.postId}`;
}
