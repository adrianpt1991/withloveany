import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// The list of articles while it loads: the toolbar, the tabs and some rows,
// with the same sizes, so nothing jumps when the content arrives. Hidden
// from screen readers, which hear the status message instead.
export async function PostsSkeleton() {
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.posts" });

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
        <div className="flex flex-col gap-1.5 sm:items-end">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-60" />
        </div>
      </div>

      <div aria-hidden="true" className="flex h-10 items-center gap-6 border-b px-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-4 w-20" />
        ))}
      </div>

      <div aria-hidden="true" className="flex flex-col gap-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </div>
    </div>
  );
}
