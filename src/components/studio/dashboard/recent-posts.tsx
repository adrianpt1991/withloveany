import { FileTextIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import Link from "next/link";
import { EmptyState } from "@/components/studio/empty-state";
import { PostLocales } from "@/components/studio/posts/post-locales";
import { PostStatusBadge } from "@/components/studio/posts/post-status-badge";
import { Card, CardContent, CardHeader } from "@/components/studio/ui/card";
import { siteConfig } from "@/config/site";
import type { PostSummary } from "@/lib/studio/post-summary";
import { cn } from "@/lib/utils";

type RecentPostsProps = {
  posts: PostSummary[];
  // The reference for "3 days ago", read by the page once the request is
  // known.
  now: Date;
  className?: string;
};

// The articles edited most recently, whatever their status. As in the list,
// the title's link covers the whole row (relative), so a click anywhere on
// it opens the article.
export async function RecentPosts({ posts, now, className }: RecentPostsProps) {
  const locale = siteConfig.studioLocale;
  const [t, tPosts, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.dashboard.recent" }),
    getTranslations({ locale, namespace: "Studio.posts" }),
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
                className="relative flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3 first:pt-0 last:pb-0"
              >
                <Link
                  href={`/studio/posts/${post.id}`}
                  className={cn(
                    "min-w-0 basis-full truncate font-medium outline-none after:absolute after:inset-0 hover:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring sm:flex-1 sm:basis-auto",
                    post.title === null && "font-normal text-muted-foreground italic",
                  )}
                >
                  {post.title ?? tPosts("untitled")}
                </Link>

                <PostStatusBadge status={post.status} />
                <PostLocales languages={post.languages} />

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
