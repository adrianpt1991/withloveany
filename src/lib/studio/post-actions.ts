"use server";

import "server-only";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { db } from "@/db";
import { posts, postTranslations } from "@/db/schema";
import { routing } from "@/i18n/routing";
import { requireRole } from "@/lib/auth/session";
import { readingTime } from "@/lib/content/reading-time";
import { deleteDraftSchema } from "@/lib/validation/post";
import { emptyDoc, NEW_POST_TITLE, provisionalSlug } from "./draft";
import { FLASH_COOKIE, type Flash } from "./flash";

// The studio's Server Actions on articles. "use server" makes every function
// exported here callable from the browser: Next.js gives each one an id, and
// anyone who has that id can call it with a POST request and arguments of
// their choosing, without going through the studio's interface. So each
// action checks the role itself and validates what it receives, whatever
// the form already does.
//
// Each one has the shape useActionState expects, (previousState, formData),
// and returns either nothing useful (it redirects) or an error as a key of
// the Studio messages. The technical error goes to the server's log, never
// to the browser.

export type CreateDraftState = { error: "createFailed" } | null;

// Creates an empty draft, by the current user, and opens its page. It reads
// nothing from the form: whatever a request sends is ignored, so there is no
// input to validate.
export async function createDraft(): Promise<CreateDraftState> {
  const user = await requireRole("editor", "/studio/posts");

  let postId: string;
  try {
    // Two rows that only make sense together, the post and its English
    // translation: in a transaction, either both are written or neither.
    postId = await db.transaction(async (tx) => {
      const [post] = await tx
        .insert(posts)
        .values({ type: "article", status: "draft", authorId: user.id })
        .returning({ id: posts.id });

      const content = emptyDoc();
      await tx.insert(postTranslations).values({
        postId: post.id,
        locale: routing.defaultLocale,
        title: NEW_POST_TITLE,
        slug: provisionalSlug(post.id),
        excerpt: "",
        content,
        readingTime: readingTime(content),
      });

      return post.id;
    });
  } catch (error) {
    console.error("Could not create a draft:", error);
    return { error: "createFailed" };
  }

  // Outside the try: redirect() works by throwing, and a catch would stop
  // it. refresh() first, so the pages the browser keeps for Back and Forward
  // (the list, the dashboard) are fetched again and show the new draft.
  refresh();
  redirect(`/studio/posts/${postId}`);
}

export type DeleteDraftState = { error: "notDraft" | "deleteFailed" } | null;

// Deletes a draft with its translations and its rooms and tags, then goes
// back to the list with a notice. Only drafts: a published or scheduled
// article stays, even if the request asks for it.
export async function deleteDraft(
  _previousState: DeleteDraftState,
  formData: FormData,
): Promise<DeleteDraftState> {
  await requireRole("editor", "/studio/posts");

  const input = deleteDraftSchema.safeParse({ postId: formData.get("postId") });
  if (!input.success) {
    return { error: "deleteFailed" };
  }

  let deleted: { id: string }[];
  try {
    // One statement checks and deletes: WHERE status = 'draft' leaves no
    // moment in which the post could be published between a check and the
    // delete. The foreign keys' ON DELETE CASCADE removes its translations,
    // rooms and tags within the same statement, which Postgres applies as a
    // whole or not at all.
    deleted = await db
      .delete(posts)
      .where(and(eq(posts.id, input.data.postId), eq(posts.status, "draft")))
      .returning({ id: posts.id });
  } catch (error) {
    console.error("Could not delete a draft:", error);
    return { error: "deleteFailed" };
  }

  // Nothing deleted: the post is no longer a draft, or no longer exists.
  if (deleted.length === 0) {
    return { error: "notDraft" };
  }

  // The notice for the list (see flash.ts). Not httpOnly: the browser
  // deletes it once shown. It holds nothing secret.
  const flash: Flash = "postDeleted";
  (await cookies()).set(FLASH_COOKIE, flash, {
    path: "/studio",
    maxAge: 60,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  refresh();
  // replace: the deleted draft's page leaves the history, so Back does not
  // return to it.
  redirect("/studio/posts", RedirectType.replace);
}
