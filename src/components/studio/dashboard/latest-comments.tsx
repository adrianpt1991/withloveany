import { MessageSquareIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/studio/empty-state";
import { Card, CardContent, CardHeader } from "@/components/studio/ui/card";
import { siteConfig } from "@/config/site";

// The latest comments. Readers cannot comment until phase 4, so for now the
// block only shows its empty state.
export async function LatestComments({ className }: { className?: string }) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.dashboard.comments",
  });

  return (
    <Card className={className}>
      <CardHeader>
        <h2 className="text-base">{t("title")}</h2>
      </CardHeader>

      <CardContent>
        <EmptyState
          icon={MessageSquareIcon}
          title={t("empty.title")}
          description={t("empty.description")}
        />
      </CardContent>
    </Card>
  );
}
