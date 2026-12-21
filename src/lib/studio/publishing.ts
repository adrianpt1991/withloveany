import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import { media, postRooms, posts, postTranslations } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { translationReadiness } from "@/lib/content/translation-readiness";
import type { PostStatus } from "@/lib/content/types";
import { postIdSchema } from "@/lib/validation/post";
import { type PublishChecklist, type PublishFacts, publishChecklist } from "./publish-checklist";

// Publishing an article, on the server: what its checklist sees in the
// database, and the transaction that publishes it. The publishPost Server
// Action uses it, and so will scheduled publishing (step 3.19).

// The database, or a transaction: both run queries the same way.
type Executor = typeof db | Transaction;

// Locks the article's row until the transaction ends, and returns its
// status (null if there is no such article). Another transaction that asks
// for the same lock waits for this one to commit or roll back.
//
// Every transaction that changes an article and its translations calls it
// first: publishing, and saving, adding or deleting a translation. Taking
// the locks in the same order (the article, then its translations) is what
// keeps two of them from each waiting for a lock the other holds, a
// deadlock, which Postgres would end by cancelling one.
export async function lockPost(tx: Transaction, postId: string): Promise<PostStatus | null> {
  const [post] = await tx
    .select({ status: posts.status })
    .from(posts)
    .where(eq(posts.id, postId))
    .for("update");
  return post?.status ?? null;
}

// What the checklist looks at, read from the database. null when no post
// has this id. One query at a time: in a transaction they share a single
// connection.
async function loadPublishFacts(executor: Executor, postId: string): Promise<PublishFacts | null> {
  // LEFT JOIN: a draft may have no cover.
  const [post] = await executor
    .select({ seasonId: posts.seasonId, categoryId: posts.categoryId, altEn: media.altEn })
    .from(posts)
    .leftJoin(media, eq(media.id, posts.coverMediaId))
    .where(eq(posts.id, postId));
  if (!post) {
    return null;
  }

  const roomCount = await executor.$count(postRooms, eq(postRooms.postId, postId));
  const translations = await executor
    .select({
      locale: postTranslations.locale,
      title: postTranslations.title,
      slug: postTranslations.slug,
      excerpt: postTranslations.excerpt,
      content: postTranslations.content,
    })
    .from(postTranslations)
    .where(eq(postTranslations.postId, postId));

  return {
    // The rule itself, on the fields as saved: publishing does not rely
    // on the `ready` each save stored, and stores it again (see below).
    translations: translations.map(({ locale, ...fields }) => ({
      locale,
      readiness: translationReadiness(fields),
    })),
    cover: post.altEn === null ? null : { altEn: post.altEn },
    hasSeason: post.seasonId !== null,
    hasCategory: post.categoryId !== null,
    roomCount,
  };
}

// An article's checklist, for the publish dialog. null when no post has
// this id.
export async function getPublishChecklist(postId: string): Promise<PublishChecklist | null> {
  await requireRole("editor", `/studio/posts/${postId}`);

  // As in getStudioPost: a malformed id matches no post.
  if (!postIdSchema.safeParse(postId).success) {
    return null;
  }

  const facts = await loadPublishFacts(db, postId);
  return facts && publishChecklist(facts);
}

export type PublishOutcome =
  | "published"
  // No such article.
  | "notFound"
  // The article no longer has the status the caller expected: someone
  // published, scheduled or unpublished it in the meantime.
  | "statusChanged"
  // Something is missing: nothing was written.
  | { checklist: PublishChecklist };

// Publishes an article that is in `expectedStatus`, inside a transaction the
// caller opens. The checklist runs again here, on the locked row: what the
// dialog showed may have changed since, and a request can skip the dialog.
export async function publishInTransaction(
  tx: Transaction,
  postId: string,
  expectedStatus: Exclude<PostStatus, "published">,
): Promise<PublishOutcome> {
  const status = await lockPost(tx, postId);
  if (status === null) {
    return "notFound";
  }
  if (status !== expectedStatus) {
    return "statusChanged";
  }

  const facts = await loadPublishFacts(tx, postId);
  if (!facts) {
    return "notFound";
  }
  const checklist = publishChecklist(facts);
  if (!checklist.canPublish) {
    return { checklist };
  }

  // now() is the time the transaction started: the article and its
  // translations get the same date. Drizzle sets updated_at.
  await tx
    .update(posts)
    .set({
      status: "published",
      publishedAt: sql`now()`,
      // Only the first time: publishing again after unpublishing keeps it.
      firstPublishedAt: sql`coalesce(${posts.firstPublishedAt}, now())`,
      scheduledAt: null,
    })
    .where(eq(posts.id, postId));

  // Each translation keeps what the rule says now. The ready ones appear on
  // the site from this moment, and their slugs lock (savePostTranslation).
  for (const { locale, readiness } of facts.translations) {
    await tx
      .update(postTranslations)
      .set({
        ready: readiness.ready,
        firstPublishedAt: readiness.ready
          ? sql`coalesce(${postTranslations.firstPublishedAt}, now())`
          : undefined,
        // Publishing is not an edit. Set to itself, so Drizzle does not set
        // it to now: the editor that is open sends this updated_at back with
        // its next save, and a new one would look like someone else's save
        // (optimistic concurrency, in savePostTranslation).
        updatedAt: sql`${postTranslations.updatedAt}`,
      })
      .where(and(eq(postTranslations.postId, postId), eq(postTranslations.locale, locale)));
  }

  return "published";
}
