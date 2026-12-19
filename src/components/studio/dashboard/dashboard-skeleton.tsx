import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader } from "@/components/studio/ui/card";
import { Skeleton } from "@/components/studio/ui/skeleton";
import { siteConfig } from "@/config/site";

// The dashboard while its data loads: the same blocks, with the same sizes,
// so nothing jumps when the content arrives. Hidden from screen readers,
// which hear the status message instead.
export async function DashboardSkeleton() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.dashboard",
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <p role="status" className="sr-only">
        {t("loading")}
      </p>

      <div
        aria-hidden="true"
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex flex-col gap-1.5 sm:items-end">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-4 w-60" />
        </div>
      </div>

      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index} className="gap-1 px-5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-10" />
          </Card>
        ))}
      </div>

      <div aria-hidden="true" className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-5 w-full" />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-36 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
