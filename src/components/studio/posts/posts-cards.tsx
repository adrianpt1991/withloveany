import { getFormatter, getTranslations } from "next-intl/server";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { StudioPost } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";
import { PostLocales } from "./post-locales";
import { PostStatusBadge } from "./post-status-badge";

type PostsCardsProps = {
  posts: StudioPost[];
  // The reference for "3 days ago", read by the page once the request is
  // known.
  now: Date;
  className?: string;
};

// The list of articles below md, where the table's six columns do not fit:
// one card per article, with the same data. As in the table, the title's
// link covers the whole card.
export async function PostsCards({ posts, now, className }: PostsCardsProps) {
  const locale = siteConfig.studioLocale;
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.posts" }),
    getFormatter({ locale }),
  ]);

  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {posts.map((post) => (
        <li
          key={post.id}
          className="relative flex flex-col gap-2 rounded-lg border p-4 transition-colors hover:bg-muted/50"
        >
          <Link
            href={`/studio/posts/${post.id}`}
            className={cn(
              "font-medium outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50",
              post.title === null && "font-normal text-muted-foreground italic",
            )}
          >
            {post.title ?? t("untitled")}
          </Link>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <PostStatusBadge status={post.status} />
            <PostLocales languages={post.languages} />
          </div>

          <p className="text-sm text-muted-foreground">
            {post.season ?? t("allYear")} · {post.author ?? t("noAuthor")} ·{" "}
            <time dateTime={post.updatedAt.toISOString()}>
              {format.relativeTime(post.updatedAt, now)}
            </time>
          </p>
        </li>
      ))}
    </ul>
  );
}
