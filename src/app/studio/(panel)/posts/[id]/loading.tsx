import { getTranslations } from "next-intl/server";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// Next.js wraps the article's page in <Suspense fallback={<PostLoading />}>:
// the back link, the status and the editor's place, while the article loads.
// Hidden from screen readers, which hear the status message instead.
export default async function PostLoading() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.posts.editor",
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>

      <div aria-hidden="true" className="flex flex-col gap-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-32" />
        {/* The page's two columns: the editor (title, excerpt, toolbar and
            text) and the settings. */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex flex-col gap-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
          <Skeleton className="h-[32rem] w-full" />
        </div>
      </div>
    </div>
  );
}
