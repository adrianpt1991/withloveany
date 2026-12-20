import { ImagesIcon, SearchXIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { EmptyState } from "@/components/studio/empty-state";
import { FlashToast } from "@/components/studio/flash-toast";
import { ImageDetailSheet } from "@/components/studio/media/image-detail-sheet";
import { MediaGrid } from "@/components/studio/media/media-grid";
import { MediaSearch } from "@/components/studio/media/media-search";
import { UploadImageButton } from "@/components/studio/media/upload-image-button";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { FLASH_COOKIE, toFlash } from "@/lib/studio/flash";
import { getStudioImageDetail, getStudioImages } from "@/lib/studio/media";
import {
  MAX_MEDIA_SHOWN,
  MEDIA_PAGE_SIZE,
  mediaListHref,
  parseMediaListParams,
} from "@/lib/studio/media-list";

// The image library, at /studio/media. Editors and admins.
//
// As the list of articles, what it shows lives in the URL: ?q= is the search,
// ?limit= how many images are shown ("Cargar más" adds a page), and ?image=
// the image open in the detail panel. searchParams only exists once a
// request arrives, so the page renders on each request, inside loading.tsx's
// <Suspense>.
export default async function MediaPage({ searchParams }: PageProps<"/studio/media">) {
  await requireRole("editor", "/studio/media");

  const params = parseMediaListParams(await searchParams);
  const { query, limit, imageId } = params;
  const [list, detail, t, tFlash, cookieStore] = await Promise.all([
    getStudioImages({ query, offset: 0, limit }),
    imageId === undefined ? null : getStudioImageDetail(imageId),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.media.library" }),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.flash" }),
    cookies(),
  ]);

  // A notice left by a Server Action that redirected here: "Imagen
  // eliminada" (see src/lib/studio/flash.ts).
  const flash = toFlash(cookieStore.get(FLASH_COOKIE)?.value);
  const flashToast = flash && <FlashToast flash={flash} message={tFlash(flash)} />;

  // As on the list of articles: the time can only be read once the page
  // depends on the request.
  const now = new Date();

  // The panel of the image in ?image=, if it still exists. Its key: another
  // image gets a new panel, with its own state.
  const detailSheet = detail && (
    <ImageDetailSheet
      key={detail.id}
      image={detail}
      closeHref={mediaListHref({ query, limit })}
      query={query}
      limit={limit}
      now={now}
    />
  );

  // No images at all: only an invitation to upload the first one.
  if (list.total === 0 && query === undefined) {
    return (
      <div className="mx-auto max-w-6xl">
        {flashToast}
        <EmptyState
          icon={ImagesIcon}
          title={t("empty.title")}
          description={t("empty.description")}
          className="rounded-lg border border-dashed py-16"
        >
          <UploadImageButton />
        </EmptyState>
      </div>
    );
  }

  const hasMore = list.images.length < list.total;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {flashToast}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <MediaSearch query={query} />
        <UploadImageButton />
      </div>

      {/* A screen reader announces the new count when a search or "Cargar
          más" changes the grid, since the page updates without moving
          focus. */}
      <p role="status" className="text-sm text-muted-foreground tabular-nums">
        {t("shown", { shown: list.images.length, total: list.total })}
      </p>

      {list.images.length > 0 ? (
        <MediaGrid images={list.images} params={params} />
      ) : (
        <EmptyState
          icon={SearchXIcon}
          title={t("noResults.title")}
          description={t("noResults.description")}
        >
          <Link href={mediaListHref({})} className={buttonVariants({ variant: "outline" })}>
            {t("noResults.showAll")}
          </Link>
        </EmptyState>
      )}

      {hasMore &&
        (limit < MAX_MEDIA_SHOWN ? (
          // A link, not a button: the next page is a URL like any other.
          // scroll={false} keeps the place, and the images already shown
          // stay as they are, since React keeps the elements whose key has
          // not changed.
          <Link
            href={mediaListHref({ query, limit: limit + MEDIA_PAGE_SIZE })}
            scroll={false}
            className={buttonVariants({ variant: "outline", className: "self-center" })}
          >
            {t("loadMore")}
          </Link>
        ) : (
          <p className="self-center text-sm text-muted-foreground">{t("limitReached")}</p>
        ))}

      {detailSheet}
    </div>
  );
}
