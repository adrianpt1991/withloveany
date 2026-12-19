import { getTranslations } from "next-intl/server";
import { Card } from "@/components/studio/ui/card";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";

const STATUSES: PostStatus[] = ["draft", "scheduled", "published"];

// One card per status, with its number of articles.
export async function PostCounts({ counts }: { counts: Record<PostStatus, number> }) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.dashboard.counts",
  });

  return (
    <section aria-labelledby="post-counts-title">
      <h2 id="post-counts-title" className="sr-only">
        {t("label")}
      </h2>

      {/* A description list pairs each term (<dt>, the status) with its
          value (<dd>, the count), so a screen reader reads "Drafts, 2". A
          <div> may wrap each pair: here, the card. */}
      <dl className="grid gap-4 sm:grid-cols-3">
        {STATUSES.map((status) => (
          <Card key={status} className="gap-1 px-5">
            <dt className="text-sm text-muted-foreground">{t(status)}</dt>
            <dd className="text-3xl font-semibold tabular-nums">{counts[status]}</dd>
          </Card>
        ))}
      </dl>
    </section>
  );
}
