import "server-only";
import { asc, count, desc, inArray } from "drizzle-orm";
import { db } from "@/db";
import { posts, postTranslations } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import type { PostStatus } from "@/lib/content/types";
import { type RecentPost, summarizePost, toStatusCounts } from "./post-summary";

// The studio's dashboard data, for editors and admins. Unlike src/lib/posts.ts
// it reads every post, whatever its status, and caches nothing: no
// "use cache", so with Cache Components each request runs the queries again
// and the dashboard always shows the database as it is. It must render
// inside <Suspense>, which loading.tsx provides.
//
// Each function checks the role itself, not only the page that calls it: a
// data function behind a private page protects its own data. The session
// read is cached per request, so the check costs no extra query.

const RECENT_POSTS_LIMIT = 5;

// How many posts each status has: drafts, scheduled and published.
export async function getPostCountsByStatus(): Promise<Record<PostStatus, number>> {
  await requireRole("editor", "/studio");

  const rows = await db
    .select({ status: posts.status, count: count() })
    .from(posts)
    .groupBy(posts.status);

  return toStatusCounts(rows);
}

// The posts edited most recently, with their title, status and languages.
// Two queries, whatever the number of posts: the posts, then the
// translations of all of them at once.
export async function getRecentlyEditedPosts(): Promise<RecentPost[]> {
  await requireRole("editor", "/studio");

  const recent = await db
    .select({ id: posts.id, status: posts.status, updatedAt: posts.updatedAt })
    .from(posts)
    // The id breaks ties, so posts saved at the same time keep one order.
    .orderBy(desc(posts.updatedAt), asc(posts.id))
    .limit(RECENT_POSTS_LIMIT);

  if (recent.length === 0) {
    return [];
  }

  const translations = await db
    .select({
      postId: postTranslations.postId,
      locale: postTranslations.locale,
      title: postTranslations.title,
    })
    .from(postTranslations)
    .where(
      inArray(
        postTranslations.postId,
        recent.map((post) => post.id),
      ),
    );

  const translationsByPost = Map.groupBy(translations, (row) => row.postId);
  return recent.map((post) => summarizePost(post, translationsByPost.get(post.id) ?? []));
}
