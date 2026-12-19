import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/studio/ui/badge";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";

const STATUS_VARIANTS = {
  draft: "outline",
  scheduled: "secondary",
  published: "default",
} as const satisfies Record<PostStatus, string>;

// A post's status as a label: Borrador, Programado or Publicado.
export async function PostStatusBadge({ status }: { status: PostStatus }) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.postStatus",
  });

  return <Badge variant={STATUS_VARIANTS[status]}>{t(status)}</Badge>;
}
