import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// The list of users while it loads: the intro, the search, the tabs and some
// rows, with the same sizes. Hidden from screen readers, which hear the
// status message instead.
export async function UsersSkeleton() {
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.users" });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>

      <Skeleton aria-hidden="true" className="h-10 w-full max-w-2xl" />

      <div aria-hidden="true" className="flex flex-wrap gap-2">
        <Skeleton className="h-8 w-full sm:w-72" />
        <Skeleton className="h-8 w-20" />
      </div>

      <div aria-hidden="true" className="flex h-10 items-center gap-6 border-b px-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-4 w-20" />
        ))}
      </div>

      <div aria-hidden="true" className="flex flex-col gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
