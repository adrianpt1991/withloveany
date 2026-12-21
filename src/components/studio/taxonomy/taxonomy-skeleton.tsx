import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// The taxonomy page while it loads: the tabs, the toolbar and some rows,
// with the same sizes, so nothing jumps when the content arrives. Hidden
// from screen readers, which hear the status message instead.
export async function TaxonomySkeleton() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.taxonomy",
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>

      <Skeleton aria-hidden="true" className="h-8 w-72" />

      <div
        aria-hidden="true"
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <Skeleton className="h-4 w-full sm:w-96" />
        <Skeleton className="h-8 w-36" />
      </div>

      <div aria-hidden="true" className="flex h-10 items-center gap-6 border-b px-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-4 w-20" />
        ))}
      </div>

      <div aria-hidden="true" className="flex flex-col gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </div>
    </div>
  );
}
