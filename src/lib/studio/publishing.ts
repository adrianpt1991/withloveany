import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import { media, postRooms, posts, postTranslations } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { translationReadiness } from "@/lib/content/translation-readiness";
import type { PostStatus } from "@/lib/content/types";
import { postIdSchema } from "@/lib/validation/post";
import { type PublishChecklist, type PublishFacts, publishChecklist } from "./publish-checklist";
import { revalidatePost } from "./revalidate";
import { duePosts } from "./schedule";

// Publishing an article, on the server: what its checklist sees in the
// database, and the transactions that publish and schedule it. The Server
// Actions in publish-actions.ts use them, and so does the daily cron job,
// through publishDuePosts.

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

// Why an article cannot be published or scheduled.
type Refusal = Exclude<PublishOutcome, "published">;

// What publishing and scheduling check first, inside the caller's
// transaction, on the locked row: the article is still in `expectedStatus`,
// and its checklist allows it. What the dialog showed may have changed
// since, and a request can skip the dialog. Returns what the checklist saw,
// for publishInTransaction to store.
async function checkBeforePublishing(
  tx: Transaction,
  postId: string,
  expectedStatus: Exclude<PostStatus, "published">,
): Promise<{ ok: true; facts: PublishFacts } | { ok: false; refusal: Refusal }> {
  const status = await lockPost(tx, postId);
  if (status === null) {
    return { ok: false, refusal: "notFound" };
  }
  if (status !== expectedStatus) {
    return { ok: false, refusal: "statusChanged" };
  }

  const facts = await loadPublishFacts(tx, postId);
  if (!facts) {
    return { ok: false, refusal: "notFound" };
  }
  const checklist = publishChecklist(facts);
  if (!checklist.canPublish) {
    return { ok: false, refusal: { checklist } };
  }
  return { ok: true, facts };
}

// Publishes an article that is in `expectedStatus`, inside a transaction the
// caller opens: a draft ("Publicar"), or a scheduled article ("Publicar
// ahora", and the cron job).
export async function publishInTransaction(
  tx: Transaction,
  postId: string,
  expectedStatus: Exclude<PostStatus, "published">,
): Promise<PublishOutcome> {
  const check = await checkBeforePublishing(tx, postId, expectedStatus);
  if (!check.ok) {
    return check.refusal;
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
  for (const { locale, readiness } of check.facts.translations) {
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

export type ScheduleOutcome = "scheduled" | Refusal;

// Schedules an article that is in `expectedStatus` for the day that begins
// at `scheduledAt`, inside a transaction the caller opens: a draft
// ("Programar"), or a scheduled article ("Cambiar fecha"). The same
// checklist as publishing: the cron job will publish it without asking, so
// it must be ready now. The cron job checks it again on the day.
export async function scheduleInTransaction(
  tx: Transaction,
  postId: string,
  expectedStatus: Exclude<PostStatus, "published">,
  scheduledAt: Date,
): Promise<ScheduleOutcome> {
  const check = await checkBeforePublishing(tx, postId, expectedStatus);
  if (!check.ok) {
    return check.refusal;
  }

  // Nothing on the site changes: the translations' ready flags are stored
  // when the article is published. Drizzle sets updated_at.
  await tx.update(posts).set({ status: "scheduled", scheduledAt }).where(eq(posts.id, postId));
  return "scheduled";
}

// What a run of the cron job did: how many scheduled articles it published,
// how many it left scheduled because something is missing, and how many
// failed with an error. All three are counts, without ids or titles: the
// response is the job's log line on Vercel.
export type PublishDueSummary = { published: number; notReady: number; failed: number };

// Publishes the scheduled articles whose day has come at `now`, for the
// daily cron job (src/app/api/cron/publish-scheduled/route.ts). Nobody is
// signed in: the route checks CRON_SECRET instead of a role.
//
// Running it twice does no harm, which matters because Vercel may call the
// job twice: the second run finds nothing due, or, if both run at once,
// waits for the first one's lock and finds the article published.
export async function publishDuePosts(now: Date): Promise<PublishDueSummary> {
  // Scheduled articles are few. Which ones are due is decided by duePosts,
  // the tested rule, rather than in SQL.
  const scheduled = await db
    .select({ id: posts.id, scheduledAt: posts.scheduledAt })
    .from(posts)
    .where(eq(posts.status, "scheduled"));

  const summary: PublishDueSummary = { published: 0, notReady: 0, failed: 0 };
  // One at a time, each in its own transaction: one that fails does not
  // stop the others.
  for (const { id } of duePosts(scheduled, now)) {
    let outcome: PublishOutcome;
    try {
      outcome = await db.transaction(async (tx): Promise<PublishOutcome> => {
        // Again, on the locked row: since the list was read, Any may have
        // moved it to another day, or published it. Either way, its status
        // is no longer "scheduled and due".
        const [post] = await tx
          .select({ scheduledAt: posts.scheduledAt })
          .from(posts)
          .where(and(eq(posts.id, id), eq(posts.status, "scheduled")))
          .for("update");
        if (!post || duePosts([post], now).length === 0) {
          return "statusChanged";
        }
        return publishInTransaction(tx, id, "scheduled");
      });
    } catch (error) {
      console.error(`Could not publish scheduled post ${id}:`, error);
      summary.failed++;
      continue;
    }

    if (outcome === "published") {
      // After the transaction: the next visit must find it committed.
      revalidatePost(id, "route");
      summary.published++;
    } else if (typeof outcome === "object") {
      // It stays scheduled, and the next run tries again. Its page in the
      // studio shows what is missing when Any opens "Publicar ahora".
      const missing = outcome.checklist.items
        .filter((item) => item.state === "missing")
        .map((item) => item.key);
      console.warn(`Scheduled post ${id} was not published: it is missing ${missing.join(", ")}.`);
      summary.notReady++;
    }
    // "statusChanged" or "notFound": another run published it, or Any
    // changed it. Nothing to do.
  }

  return summary;
}
