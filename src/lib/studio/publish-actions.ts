"use server";

import "server-only";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import {
  cancelScheduleSchema,
  publishPostSchema,
  schedulePostSchema,
  unpublishPostSchema,
} from "@/lib/validation/post";
import {
  type PublishOutcome,
  publishInTransaction,
  type ScheduleOutcome,
  scheduleInTransaction,
} from "./publishing";
import { revalidatePost } from "./revalidate";
import { earliestScheduleDay, startOfLocalDay } from "./schedule";

// Publishing, scheduling and unpublishing an article, from its page in the
// studio. As in post-actions.ts, anyone could call these with a request of
// their own: each one checks the role and validates what it receives. All
// have the shape useActionState expects and return null when they worked,
// or an error as a key of Studio.posts.publish.errors, .unpublish.errors or
// .cancelSchedule.errors.

export type PublishPostState = {
  error: "notReady" | "statusChanged" | "notFound" | "publishFailed";
} | null;

// Publishes a draft ("Publicar") or a scheduled article ("Publicar ahora"),
// if its checklist allows it now, on the server.
export async function publishPost(
  _previousState: PublishPostState,
  formData: FormData,
): Promise<PublishPostState> {
  await requireRole("editor", "/studio/posts");

  const input = publishPostSchema.safeParse({
    postId: formData.get("postId"),
    expectedStatus: formData.get("expectedStatus"),
  });
  if (!input.success) {
    return { error: "notFound" };
  }
  const { postId, expectedStatus } = input.data;

  let outcome: PublishOutcome;
  try {
    outcome = await db.transaction((tx) => publishInTransaction(tx, postId, expectedStatus));
  } catch (error) {
    console.error("Could not publish a post:", error);
    return { error: "publishFailed" };
  }

  if (outcome === "notFound") {
    return { error: "notFound" };
  }
  if (outcome !== "published") {
    // The page renders again, so the dialog shows the article as it is now:
    // its checklist, or its new status.
    refresh();
    return { error: outcome === "statusChanged" ? "statusChanged" : "notReady" };
  }

  // On the site at once, and in the studio: updateTag renders this page
  // again, published, in the action's response, and the browser drops the
  // pages it keeps, so the list and the dashboard show the change.
  revalidatePost(postId);
  return null;
}

export type SchedulePostState = {
  error: "dayInvalid" | "dayTooSoon" | "notReady" | "statusChanged" | "notFound" | "scheduleFailed";
} | null;

// Schedules a draft ("Programar"), or moves a scheduled article to another
// day ("Cambiar fecha"), if its checklist allows it now. The cron job
// publishes it on the morning of that day, in the site's time zone.
export async function schedulePost(
  _previousState: SchedulePostState,
  formData: FormData,
): Promise<SchedulePostState> {
  await requireRole("editor", "/studio/posts");

  const input = schedulePostSchema.safeParse({
    postId: formData.get("postId"),
    expectedStatus: formData.get("expectedStatus"),
    day: formData.get("day"),
  });
  if (!input.success) {
    const badDay = input.error.issues.some((issue) => issue.path[0] === "day");
    return { error: badDay ? "dayInvalid" : "notFound" };
  }
  const { postId, expectedStatus, day } = input.data;

  // From tomorrow, as the date field's min says: a request can skip it.
  // Days are compared as text: "2026-12-23" < "2027-01-01".
  if (day < earliestScheduleDay(new Date(), siteConfig.timeZone)) {
    return { error: "dayTooSoon" };
  }

  let outcome: ScheduleOutcome;
  try {
    outcome = await db.transaction((tx) =>
      scheduleInTransaction(tx, postId, expectedStatus, startOfLocalDay(day, siteConfig.timeZone)),
    );
  } catch (error) {
    console.error("Could not schedule a post:", error);
    return { error: "scheduleFailed" };
  }

  if (outcome === "notFound") {
    return { error: "notFound" };
  }

  // No revalidatePost: a scheduled article is not on the site, so nothing
  // there changes. The page renders again, in the action's response: with
  // its new status and day, or with what changed (its checklist, its
  // status). The studio's lists are dynamic, and read it on their next
  // visit.
  refresh();
  if (outcome === "scheduled") {
    return null;
  }
  return { error: outcome === "statusChanged" ? "statusChanged" : "notReady" };
}

export type UnpublishPostState = { error: "notPublished" | "unpublishFailed" } | null;

// Takes a published article off the site: it goes back to drafts. Its
// first_published_at stays, in the article and in its translations, so
// their slugs stay locked: links to them exist, and they work again if the
// article is published again.
export async function unpublishPost(
  _previousState: UnpublishPostState,
  formData: FormData,
): Promise<UnpublishPostState> {
  await requireRole("editor", "/studio/posts");

  const input = unpublishPostSchema.safeParse({ postId: formData.get("postId") });
  if (!input.success) {
    return { error: "unpublishFailed" };
  }
  const { postId } = input.data;

  let unpublished: { id: string }[];
  try {
    // One statement checks and writes: WHERE status = 'published'. It
    // touches no translation, so it needs no lockPost. Drizzle sets
    // updated_at.
    unpublished = await db
      .update(posts)
      .set({ status: "draft", publishedAt: null })
      .where(and(eq(posts.id, postId), eq(posts.status, "published")))
      .returning({ id: posts.id });
  } catch (error) {
    console.error("Could not unpublish a post:", error);
    return { error: "unpublishFailed" };
  }

  // Not published any more, or gone: the page shows it as it is.
  if (unpublished.length === 0) {
    refresh();
    return { error: "notPublished" };
  }

  // Its page and the listings that showed it: the next visit finds no
  // article at its address.
  revalidatePost(postId);
  return null;
}

export type CancelScheduleState = { error: "notScheduled" | "cancelFailed" } | null;

// "Cancelar programación": a scheduled article goes back to drafts, and the
// cron job leaves it alone. The site does not change.
export async function cancelSchedule(
  _previousState: CancelScheduleState,
  formData: FormData,
): Promise<CancelScheduleState> {
  await requireRole("editor", "/studio/posts");

  const input = cancelScheduleSchema.safeParse({ postId: formData.get("postId") });
  if (!input.success) {
    return { error: "cancelFailed" };
  }
  const { postId } = input.data;

  let cancelled: { id: string }[];
  try {
    // One statement checks and writes, as in unpublishPost. If the cron
    // job is publishing it at this moment, this waits for its lock, then
    // finds it published and changes nothing.
    cancelled = await db
      .update(posts)
      .set({ status: "draft", scheduledAt: null })
      .where(and(eq(posts.id, postId), eq(posts.status, "scheduled")))
      .returning({ id: posts.id });
  } catch (error) {
    console.error("Could not cancel a post's schedule:", error);
    return { error: "cancelFailed" };
  }

  // Cancelled or not, the page shows the article as it is now.
  refresh();
  return cancelled.length === 0 ? { error: "notScheduled" } : null;
}
