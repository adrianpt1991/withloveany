"use server";

import "server-only";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { publishPostSchema, unpublishPostSchema } from "@/lib/validation/post";
import { type PublishOutcome, publishInTransaction } from "./publishing";
import { revalidatePost } from "./revalidate";

// Publishing and unpublishing an article, from its page in the studio. As
// in post-actions.ts, anyone could call these with a request of their own:
// each one checks the role and validates what it receives. Both have the
// shape useActionState expects and return null when they worked, or an
// error as a key of Studio.posts.publish.errors or .unpublish.errors.

export type PublishPostState = {
  error: "notReady" | "statusChanged" | "notFound" | "publishFailed";
} | null;

// Publishes a draft, if its checklist allows it now, on the server.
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
