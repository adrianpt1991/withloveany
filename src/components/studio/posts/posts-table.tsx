import { getFormatter, getTranslations } from "next-intl/server";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/studio/ui/table";
import { siteConfig } from "@/config/site";
import type { StudioPost } from "@/lib/studio/post-list";
import { cn } from "@/lib/utils";
import { PostLocales } from "./post-locales";
import { PostStatusBadge } from "./post-status-badge";

type PostsTableProps = {
  posts: StudioPost[];
  // The reference for "3 days ago", read by the page once the request is
  // known.
  now: Date;
  className?: string;
};

// The list of articles from md up: one row per article. Below md, the page
// shows PostsCards instead: six columns do not fit on a phone.
//
// The whole row opens the article, through a single link: the title's. Its
// ::after covers the row (relative), so a click anywhere on it follows the
// link, while the keyboard and screen readers find one link per article.
export async function PostsTable({ posts, now, className }: PostsTableProps) {
  const locale = siteConfig.studioLocale;
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.posts" }),
    getFormatter({ locale }),
  ]);

  return (
    <Table className={className}>
      <TableCaption className="sr-only">{t("table.caption")}</TableCaption>

      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>{t("table.title")}</TableHead>
          <TableHead>{t("table.status")}</TableHead>
          <TableHead>{t("table.languages")}</TableHead>
          <TableHead>{t("table.season")}</TableHead>
          <TableHead>{t("table.author")}</TableHead>
          <TableHead>{t("table.updatedAt")}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {posts.map((post) => (
          <TableRow key={post.id} className="relative">
            {/* w-full with max-w-0: the title takes the room the other
                columns leave, and a long one is cut with an ellipsis. */}
            <TableCell className="w-full max-w-0 py-3">
              <Link
                href={`/studio/posts/${post.id}`}
                className={cn(
                  "block truncate font-medium outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring",
                  post.title === null && "font-normal text-muted-foreground italic",
                )}
              >
                {post.title ?? t("untitled")}
              </Link>
            </TableCell>
            <TableCell>
              <PostStatusBadge status={post.status} />
            </TableCell>
            <TableCell>
              <PostLocales languages={post.languages} />
            </TableCell>
            <TableCell>{post.season ?? t("allYear")}</TableCell>
            <TableCell className={cn(post.author === null && "text-muted-foreground")}>
              {post.author ?? t("noAuthor")}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {/* Relative ("hace 3 días"), as on the dashboard: it does not
                  depend on the server's time zone. */}
              <time dateTime={post.updatedAt.toISOString()}>
                {format.relativeTime(post.updatedAt, now)}
              </time>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
