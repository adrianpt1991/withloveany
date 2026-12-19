import { FileTextIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/studio/empty-state";
import { Badge } from "@/components/studio/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/studio/ui/card";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";
import type { RecentPost } from "@/lib/studio/post-summary";
import { cn } from "@/lib/utils";

const STATUS_VARIANTS = {
  draft: "outline",
  scheduled: "secondary",
  published: "default",
} as const satisfies Record<PostStatus, string>;

type RecentPostsProps = {
  posts: RecentPost[];
  // The reference for "3 days ago", read by the page once the request is
  // known.
  now: Date;
  className?: string;
};

// The articles edited most recently, whatever their status. Not links yet:
// the editor arrives in step 3.4.
export async function RecentPosts({ posts, now, className }: RecentPostsProps) {
  const locale = siteConfig.studioLocale;
  const [t, tStatus, tLanguages, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.dashboard.recent" }),
    getTranslations({ locale, namespace: "Studio.postStatus" }),
    getTranslations({ locale, namespace: "Languages" }),
    getFormatter({ locale }),
  ]);

  return (
    <Card className={className}>
      <CardHeader>
        <h2 className="text-base">{t("title")}</h2>
      </CardHeader>

      <CardContent>
        {posts.length === 0 ? (
          <EmptyState
            icon={FileTextIcon}
            title={t("empty.title")}
            description={t("empty.description")}
          />
        ) : (
          <ul className="divide-y">
            {posts.map((post) => (
              <li
                key={post.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0"
              >
                <span
                  className={cn(
                    "min-w-0 basis-full truncate font-medium sm:flex-1 sm:basis-auto",
                    post.title === null && "font-normal text-muted-foreground italic",
                  )}
                >
                  {post.title ?? t("untitled")}
                </span>

                <Badge variant={STATUS_VARIANTS[post.status]}>{tStatus(post.status)}</Badge>

                {/* "EN · ES" on screen; the languages' names for screen
                    readers. */}
                <span className="text-xs font-medium tracking-wide text-muted-foreground">
                  <span aria-hidden="true">
                    {post.locales.map((code) => code.toUpperCase()).join(" · ")}
                  </span>
                  <span className="sr-only">
                    {format.list(post.locales.map((code) => tLanguages(code)))}
                  </span>
                </span>

                {/* Relative ("3 days ago"): it does not depend on the
                    server's time zone, unlike a date with its time. */}
                <time
                  dateTime={post.updatedAt.toISOString()}
                  className="ml-auto text-xs text-muted-foreground"
                >
                  {format.relativeTime(post.updatedAt, now)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
