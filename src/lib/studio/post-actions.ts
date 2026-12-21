"use server";

import "server-only";
import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import type { Locale } from "next-intl";
import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { db } from "@/db";
import { isUniqueViolation } from "@/db/errors";
import { media, POST_SLUG_UNIQUE, postRooms, posts, postTags, postTranslations } from "@/db/schema";
import { routing } from "@/i18n/routing";
import { requireRole } from "@/lib/auth/session";
import { readingTime } from "@/lib/content/reading-time";
import { contentMediaIds } from "@/lib/content/rich-text";
import { translationReadiness } from "@/lib/content/translation-readiness";
import type { PostStatus, RichTextDoc } from "@/lib/content/types";
import {
  addTranslationSchema,
  deleteDraftSchema,
  deleteTranslationSchema,
  postCoverSchema,
  postIdSchema,
  postSettingsSchema,
  type PostTranslationErrors,
  postTranslationSchema,
  readinessErrors,
  translationErrors,
} from "@/lib/validation/post";
import { emptyDoc, NEW_POST_TITLE, provisionalSlug } from "./draft";
import { setFlash } from "./flash-cookie";
import { STUDIO_IMAGE_COLUMNS } from "./media";
import type { StudioImage } from "./media-list";
import {
  keepOrder,
  type PostSettingsErrors,
  type PostSettingsValues,
  readPostSettingsForm,
  settingsErrors,
} from "./post-settings";
import { lockPost } from "./publishing";
import { revalidatePost } from "./revalidate";
import { findSettingsTerms, type SettingsTermIds } from "./taxonomy";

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

  // The notice for the list (see flash.ts).
  await setFlash("postDeleted");

  refresh();
  // replace: the deleted draft's page leaves the history, so Back does not
  // return to it.
  redirect("/studio/posts", RedirectType.replace);
}

export type SavePostSettingsState = {
  // What the form sent. After an action, React resets the form's fields to
  // their default values, and the form takes these as its defaults: a
  // rejected choice stays on screen, to be fixed.
  values: PostSettingsValues;
  // Next to each field.
  fieldErrors?: PostSettingsErrors;
  // For the whole form: a key of Studio.posts.settings.errors.
  error?: "saveFailed" | "notFound";
  // Shows the "Ajustes guardados" toast.
  saved?: boolean;
} | null;

// Saves an article's season, category, rooms and tags, whatever its status:
// a published article changes on the site too.
export async function savePostSettings(
  _previousState: SavePostSettingsState,
  formData: FormData,
): Promise<SavePostSettingsState> {
  await requireRole("editor", "/studio/posts");

  const values = readPostSettingsForm(formData);

  const postId = postIdSchema.safeParse(formData.get("postId"));
  if (!postId.success) {
    return { values, error: "notFound" };
  }

  // First the shape, with Zod. "" in the season select is "Todo el año".
  const input = postSettingsSchema.safeParse({ ...values, season: values.season || null });
  if (!input.success) {
    return { values, fieldErrors: settingsErrors(input.error) };
  }

  let status: PostStatus | null;
  try {
    // Then the database: whether those terms exist.
    const terms = await findSettingsTerms(input.data);
    if ("errors" in terms) {
      return { values, fieldErrors: terms.errors };
    }
    status = await writeSettings(postId.data, terms.ids);
  } catch (error) {
    console.error("Could not save a post's settings:", error);
    return { values, error: "saveFailed" };
  }

  if (status === null) {
    return { values, error: "notFound" };
  }

  // A published article changes on the site: its page, and the listings
  // that show its season, rooms and category. Drafts and scheduled articles
  // are not on the site yet.
  if (status === "published") {
    revalidatePost(postId.data);
  }
  // The pages the browser keeps for Back and Forward: the list shows each
  // article's season and last edit.
  refresh();

  return { values, saved: true };
}

export type SetPostCoverInput = {
  postId: string;
  // An image of the library, or null to remove the cover.
  mediaId: number | null;
};

export type SetPostCoverResult =
  // The new cover, or null once removed.
  | { cover: StudioImage | null }
  // Keys of Studio.posts.settings.cover.errors.
  | { error: "imageNotFound" | "coverRequired" | "notFound" | "saveFailed" };

// Sets or removes an article's cover. Called from the cover field as soon as
// an image is chosen, not from a form: it does not have useActionState's
// shape.
//
// Only a draft can go without a cover: the CHECK posts_complete_unless_draft
// requires one once an article is scheduled or published.
export async function setPostCover(input: SetPostCoverInput): Promise<SetPostCoverResult> {
  await requireRole("editor", "/studio/posts");

  const parsed = postCoverSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "notFound" };
  }
  const { postId, mediaId } = parsed.data;

  let cover: StudioImage | null = null;
  let status: PostStatus;
  try {
    if (mediaId !== null) {
      const [image] = await db
        .select(STUDIO_IMAGE_COLUMNS)
        .from(media)
        .where(eq(media.id, mediaId));
      if (!image) {
        return { error: "imageNotFound" };
      }
      cover = image;
    }

    // Removing it, only from a draft: the WHERE checks the status in the
    // same statement that writes, so the article cannot be published in
    // between. Drizzle also sets updated_at.
    const [post] = await db
      .update(posts)
      .set({ coverMediaId: mediaId })
      .where(and(eq(posts.id, postId), mediaId === null ? eq(posts.status, "draft") : undefined))
      .returning({ status: posts.status });

    if (!post) {
      // Nothing written: no such article, or one that is not a draft.
      const exists = (await db.$count(posts, eq(posts.id, postId))) > 0;
      return { error: exists ? "coverRequired" : "notFound" };
    }
    status = post.status;
  } catch (error) {
    // Among others, an image deleted after the check above: the foreign key
    // refuses it.
    console.error("Could not save a post's cover:", error);
    return { error: "saveFailed" };
  }

  // A published article shows its cover on its page and in the listings.
  if (status === "published") {
    revalidatePost(postId);
  }
  refresh();

  return { cover };
}

export type SavePostTranslationInput = {
  postId: string;
  locale: Locale;
  // The status the editor opened the article with.
  status: PostStatus;
  // The translation's updated_at when the editor opened it or last saved it.
  updatedAt: Date;
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
  // "" for none: the site then uses the title and the excerpt.
  seoTitle: string;
  seoDescription: string;
};

export type SavePostTranslationResult =
  // Saved: the translation's new updated_at, to send with the next save.
  | { updatedAt: Date }
  // Next to each field: keys of Studio.validation.
  | { error: "invalid"; fieldErrors: PostTranslationErrors }
  // conflict: since the editor opened it, someone saved this translation,
  // changed the article's status (published it, for instance) or deleted
  // it. Nothing was written.
  | { error: "conflict" | "saveFailed" };

// Saves one translation of an article: its title, slug, excerpt, text, and
// SEO title and description. Called by the editor, when it autosaves a draft
// or when Any saves on purpose, not from a form: it does not have
// useActionState's shape.
//
// Optimistic concurrency: the editor does not lock the article while it is
// open. It sends back the updated_at it read, and the write only happens if
// the translation still has it; otherwise another tab or device saved in
// between, and this save is turned down instead of overwriting their work.
//
// Each save also stores whether the translation is ready for the site
// (translationReadiness). The English version of an article that is
// published or scheduled must stay ready; any other may be saved half
// written, and the site leaves it out until it is ready.
//
// The slug must be unique in its language, and cannot change once the
// translation has been on the site (first_published_at): links to it exist
// by then, on Google, Pinterest or in a newsletter, and would break.
export async function savePostTranslation(
  input: SavePostTranslationInput,
): Promise<SavePostTranslationResult> {
  await requireRole("editor", "/studio/posts");

  const parsed = postTranslationSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "invalid", fieldErrors: translationErrors(parsed.error) };
  }
  const { postId, locale, status, updatedAt, title, slug, excerpt, content } = parsed.data;
  const { seoTitle, seoDescription } = parsed.data;

  // The text's images: unlike the cover, they have no foreign key that
  // would turn down an id the library does not have. This is the check.
  const mediaIds = contentMediaIds(content);

  let outcome: { savedAt: Date } | { fieldErrors: PostTranslationErrors } | "conflict";
  try {
    outcome = await db.transaction(async (tx) => {
      // The article first, locked until this save ends (see lockPost): it
      // cannot be published or unpublished halfway through. It still has
      // the status the editor opened it with, or the save is turned down.
      if ((await lockPost(tx, postId)) !== status) {
        return "conflict";
      }

      if (mediaIds.length > 0) {
        const found = await tx.$count(media, inArray(media.id, mediaIds));
        if (found < mediaIds.length) {
          // Someone deleted an image from the library after Any put it in
          // the text.
          return { fieldErrors: { content: "imageMissing" } };
        }
      }

      const [current] = await tx
        .select({
          slug: postTranslations.slug,
          firstPublishedAt: postTranslations.firstPublishedAt,
        })
        .from(postTranslations)
        .where(and(eq(postTranslations.postId, postId), eq(postTranslations.locale, locale)));
      if (!current) {
        return "conflict";
      }

      // The editor shows a slug already on the site as read only; this is
      // the check that counts.
      if (current.firstPublishedAt !== null && slug !== current.slug) {
        return { fieldErrors: { slug: "slugLocked" } };
      }

      // Another article's translation in the same language with this slug.
      // The unique constraint would turn the write down anyway, but with an
      // error that says nothing to Any; this says what to do.
      const taken = await tx.$count(
        postTranslations,
        and(
          eq(postTranslations.locale, locale),
          eq(postTranslations.slug, slug),
          ne(postTranslations.postId, postId),
        ),
      );
      if (taken > 0) {
        return { fieldErrors: { slug: "slugTaken" } };
      }

      const { ready, missing } = translationReadiness({ title, slug, excerpt, content });
      // Publishing needs the English version ready, and an article on the
      // site, or about to be, keeps it that way.
      if (!ready && status !== "draft" && locale === routing.defaultLocale) {
        return { fieldErrors: readinessErrors(missing) };
      }

      // One statement checks and writes, as in deleteDraft: there is no
      // moment between a check and the write in which another save could
      // slip in. Drizzle sets updated_at to now ($onUpdate). (The status
      // needs no such check: lockPost holds the article.)
      const [translation] = await tx
        .update(postTranslations)
        .set({
          // A draft's title may be empty while Any writes. The lists need
          // one: it gets the placeholder a new draft starts with, which the
          // editor shows as an empty field.
          title: title || NEW_POST_TITLE,
          slug,
          excerpt,
          content,
          seoTitle,
          seoDescription,
          readingTime: readingTime(content),
          ready,
          // Ready while its article is published: it appears on the site
          // now. coalesce keeps the date it first did, if it had already.
          // undefined leaves the column as it is.
          firstPublishedAt:
            ready && status === "published"
              ? sql`coalesce(${postTranslations.firstPublishedAt}, now())`
              : undefined,
        })
        .where(
          and(
            eq(postTranslations.postId, postId),
            eq(postTranslations.locale, locale),
            eq(postTranslations.updatedAt, updatedAt),
          ),
        )
        .returning({ updatedAt: postTranslations.updatedAt });

      // Nothing written: someone saved the translation since the editor
      // read it.
      if (!translation) {
        return "conflict";
      }

      // The list and the dashboard show the article as just edited.
      await tx.update(posts).set({ updatedAt: new Date() }).where(eq(posts.id, postId));
      return { savedAt: translation.updatedAt };
    });
  } catch (error) {
    // Another save took the slug between the check above and the write:
    // the unique constraint turned it down, and nothing was written.
    if (isUniqueViolation(error, POST_SLUG_UNIQUE)) {
      return { error: "invalid", fieldErrors: { slug: "slugTaken" } };
    }
    console.error("Could not save a post's translation:", error);
    return { error: "saveFailed" };
  }

  if (outcome === "conflict") {
    return { error: "conflict" };
  }
  if ("fieldErrors" in outcome) {
    return { error: "invalid", fieldErrors: outcome.fieldErrors };
  }

  // A published article changes on the site: its page, and the listings
  // that show its title, excerpt and reading time. A translation that has
  // just become ready also appears in the other languages' hreflang links.
  if (status === "published") {
    revalidatePost(postId);
  }
  // No refresh() for a draft: it would render the editor's page again, with
  // all its queries, after every autosave. The studio's lists are dynamic
  // and read the database again on each visit. (revalidatePost does render
  // the page again, but only when Any updates a published article.)

  return { updatedAt: outcome.savedAt };
}

export type AddPostTranslationState = { error: "notFound" | "addFailed" } | null;

// Adds a translation to an article: empty, or a copy of the English one's
// title, excerpt and text to translate over. The copy keeps the images,
// which are the same in every language, and their captions, to translate.
//
// The form has one submit button per choice, each with name="source": the
// form data carries the value of the one pressed.
//
// The new translation gets the provisional slug, so it is not ready, and the
// site does not show it until Any finishes it: nothing to revalidate.
export async function addPostTranslation(
  _previousState: AddPostTranslationState,
  formData: FormData,
): Promise<AddPostTranslationState> {
  await requireRole("editor", "/studio/posts");

  const parsed = addTranslationSchema.safeParse({
    postId: formData.get("postId"),
    locale: formData.get("locale"),
    source: formData.get("source"),
  });
  if (!parsed.success) {
    return { error: "notFound" };
  }
  const { postId, locale, source } = parsed.data;

  let added: boolean;
  try {
    added = await db.transaction(async (tx) => {
      // The article first, as every change to its translations does (see
      // lockPost). No such article: nothing to add a translation to.
      if ((await lockPost(tx, postId)) === null) {
        return false;
      }

      let fields = { title: NEW_POST_TITLE, excerpt: "", content: emptyDoc() };
      if (source === "copy") {
        const [english] = await tx
          .select({
            title: postTranslations.title,
            excerpt: postTranslations.excerpt,
            content: postTranslations.content,
          })
          .from(postTranslations)
          .where(
            and(
              eq(postTranslations.postId, postId),
              eq(postTranslations.locale, routing.defaultLocale),
            ),
          );
        // Every article has one; without it, there is nothing to copy.
        if (!english) {
          return false;
        }
        fields = english;
      }

      // Unique in its locale, as for a new draft.
      const slug = provisionalSlug(postId);
      await tx
        .insert(postTranslations)
        .values({
          postId,
          locale,
          ...fields,
          slug,
          readingTime: readingTime(fields.content),
          ready: translationReadiness({ ...fields, slug }).ready,
        })
        // Another tab may have added it first: then it is already there,
        // and the page shows it.
        .onConflictDoNothing({ target: [postTranslations.postId, postTranslations.locale] });

      // The list and the dashboard show the article as just edited.
      await tx.update(posts).set({ updatedAt: new Date() }).where(eq(posts.id, postId));
      return true;
    });
  } catch (error) {
    // Among others, an article deleted in the meantime: the foreign key
    // refuses the row.
    console.error("Could not add a post's translation:", error);
    return { error: "addFailed" };
  }

  if (!added) {
    return { error: "notFound" };
  }

  // The page, already on this language's tab, renders again with the new
  // translation in its editor.
  refresh();
  return null;
}

export type DeletePostTranslationState = { error: "deleteFailed" } | null;

// Deletes a translation, after the dialog asked, then goes back to the
// article's English tab with a notice. Never the English one: the schema
// refuses it, and so does the WHERE, should the schema ever change.
export async function deletePostTranslation(
  _previousState: DeletePostTranslationState,
  formData: FormData,
): Promise<DeletePostTranslationState> {
  await requireRole("editor", "/studio/posts");

  const input = deleteTranslationSchema.safeParse({
    postId: formData.get("postId"),
    locale: formData.get("locale"),
  });
  if (!input.success) {
    return { error: "deleteFailed" };
  }
  const { postId, locale } = input.data;

  let status: PostStatus | undefined;
  try {
    status = await db.transaction(async (tx) => {
      // The article first, as every change to its translations does (see
      // lockPost).
      const postStatus = await lockPost(tx, postId);
      if (postStatus === null) {
        return undefined;
      }

      await tx
        .delete(postTranslations)
        .where(
          and(
            eq(postTranslations.postId, postId),
            eq(postTranslations.locale, locale),
            ne(postTranslations.locale, routing.defaultLocale),
          ),
        );
      await tx.update(posts).set({ updatedAt: new Date() }).where(eq(posts.id, postId));
      return postStatus;
    });
  } catch (error) {
    console.error("Could not delete a post's translation:", error);
    return { error: "deleteFailed" };
  }

  // The translation may have been on the site: its page, its listings and
  // the hreflang links of the other languages lose it.
  if (status === "published") {
    revalidatePost(postId);
  }

  await setFlash("translationDeleted");
  refresh();
  // replace: the deleted translation's tab leaves the history.
  redirect(`/studio/posts/${postId}`, RedirectType.replace);
}

// Writes the settings in one transaction: the post's season and category,
// then its rooms and tags, replaced. Either all of it is saved or none, so
// an article never ends up with its new category and its old rooms.
// Returns the post's status, or null if the post no longer exists.
//
// Not exported: in a "use server" file, only exported functions can be
// called from the browser.
async function writeSettings(postId: string, ids: SettingsTermIds): Promise<PostStatus | null> {
  return db.transaction(async (tx) => {
    // Drizzle also sets updated_at: the list shows the article as just edited.
    const [post] = await tx
      .update(posts)
      .set({ seasonId: ids.seasonId, categoryId: ids.categoryId })
      .where(eq(posts.id, postId))
      .returning({ status: posts.status });
    if (!post) {
      return null;
    }

    // One query at a time: a transaction runs on a single connection.
    const currentRooms = await tx
      .select({ id: postRooms.roomId })
      .from(postRooms)
      .where(eq(postRooms.postId, postId))
      .orderBy(asc(postRooms.position));
    const roomIds = keepOrder(
      currentRooms.map((row) => row.id),
      ids.roomIds,
    );
    await tx.delete(postRooms).where(eq(postRooms.postId, postId));
    // There is always a room: the schema asks for at least one.
    await tx
      .insert(postRooms)
      .values(roomIds.map((roomId, position) => ({ postId, roomId, position })));

    const currentTags = await tx
      .select({ id: postTags.tagId })
      .from(postTags)
      .where(eq(postTags.postId, postId))
      .orderBy(asc(postTags.position));
    const tagIds = keepOrder(
      currentTags.map((row) => row.id),
      ids.tagIds,
    );
    await tx.delete(postTags).where(eq(postTags.postId, postId));
    // insert() needs at least one row, and an article may have no tags.
    if (tagIds.length > 0) {
      await tx
        .insert(postTags)
        .values(tagIds.map((tagId, position) => ({ postId, tagId, position })));
    }

    return post.status;
  });
}
