import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// The library while it loads: the toolbar and a grid of squares, with the
// same sizes as the real ones, so nothing jumps when the images arrive.
// Hidden from screen readers, which hear the status message instead.
export async function MediaSkeleton() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.media.library",
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>

      <div
        aria-hidden="true"
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-full sm:w-72" />
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-8 w-32" />
      </div>

      <Skeleton aria-hidden="true" className="h-4 w-28" />

      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
      >
        {Array.from({ length: 12 }, (_, index) => (
          <Skeleton key={index} className="aspect-square rounded-lg" />
        ))}
      </div>
    </div>
  );
}
