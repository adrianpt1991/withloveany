"use server";

import "server-only";
import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";
import type { Locale } from "next-intl";
import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { db, type Transaction } from "@/db";
import { isForeignKeyViolation, isUniqueViolation } from "@/db/errors";
import {
  categories,
  categoryTranslations,
  media,
  posts,
  rooms,
  roomTranslations,
  tags,
  tagTranslations,
} from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import {
  lockedSlugErrors,
  type MoveDirection,
  moveTermSchema,
  newTermSchema,
  readTermForm,
  TRANSLATION_FIELDS,
  termErrors,
  type TermFormErrors,
  type TermInput,
  type TermKind,
  termRefSchema,
  termSchema,
  type TermTranslation,
  type TermTranslations,
} from "@/lib/validation/taxonomy";
import type { Flash } from "./flash";
import { setFlash } from "./flash-cookie";
import { revalidateTaxonomy } from "./revalidate";
import { moveKey, taxonomyHref } from "./taxonomy-list";
import { TERM_TABLES } from "./terms";

// The studio's Server Actions on rooms, categories and tags. As in
// post-actions.ts, anyone can call an exported function here with arguments
// of their choosing, so each one checks the role and validates what it
// receives, whatever the form already does. Errors come back as keys of the
// Studio messages; the technical error goes to the server's log.
//
// Every change that reaches the site ends with revalidateTaxonomy().

export type TermFormState = {
  // Next to each field: keys of Studio.validation.
  fieldErrors?: TermFormErrors;
  // For the whole form: a key of Studio.taxonomy.form.errors.
  error?: "saveFailed" | "notFound" | "conflict" | "imageNotFound";
  // Saved: the term's key. Shows the toast and closes the panel, and the
  // new-tag dialog checks the new tag with it.
  saved?: { key: string };
} | null;

// Creates a room, category or tag with its translations and, for a room, its
// photo. A room or category goes last in its list.
export async function createTerm(
  _previousState: TermFormState,
  formData: FormData,
): Promise<TermFormState> {
  await requireRole("editor", "/studio/taxonomy");

  const parsed = newTermSchema.safeParse(readTermForm(formData));
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const input = parsed.data;

  let outcome: TermFormState;
  try {
    outcome = await db.transaction(async (tx) => {
      const fieldErrors = await findTaken(tx, input, null);
      if (fieldErrors) {
        return { fieldErrors };
      }
      if (!(await imageExists(tx, input.coverMediaId))) {
        return { error: "imageNotFound" };
      }

      const termId = await insertTerm(tx, input);
      await insertTranslations(tx, input.kind, termId, input.translations);
      return { saved: { key: input.key } };
    });
  } catch (error) {
    return failed(error, input.kind, "Could not create a taxonomy term:");
  }

  if (outcome?.saved) {
    revalidateTaxonomy();
  }
  return outcome;
}

// Saves a term's names and slugs and, for a room, its photo. The key names
// the term and never changes. Once a published article uses the term, its
// slugs cannot change either (lockedSlugErrors).
export async function updateTerm(
  _previousState: TermFormState,
  formData: FormData,
): Promise<TermFormState> {
  await requireRole("editor", "/studio/taxonomy");

  const parsed = termSchema.safeParse(readTermForm(formData));
  if (!parsed.success) {
    return invalid(parsed.error);
  }
  const input = parsed.data;
  const table = TERM_TABLES[input.kind];

  let outcome: TermFormState;
  try {
    outcome = await db.transaction(async (tx) => {
      // The term's row, locked until this save ends: two saves of the same
      // term take turns, and it cannot be deleted halfway through. Saving
      // an article does not take this lock, so an article could still be
      // published with this term in between: a window of milliseconds that
      // the next save would close.
      const [term] = await tx
        .select({ id: table.terms.id })
        .from(table.terms)
        .where(eq(table.terms.key, input.key))
        .for("update");
      if (!term) {
        return { error: "notFound" };
      }

      // The panel shows a locked slug as read only; this is the check that
      // counts.
      if (await hasPublishedPosts(tx, input.kind, term.id)) {
        const current = await findTranslations(tx, input.kind, term.id);
        const lockErrors = lockedSlugErrors(current, input.translations);
        if (Object.keys(lockErrors).length > 0) {
          return { fieldErrors: lockErrors };
        }
      }

      const fieldErrors = await findTaken(tx, input, term.id);
      if (fieldErrors) {
        return { fieldErrors };
      }
      if (!(await imageExists(tx, input.coverMediaId))) {
        return { error: "imageNotFound" };
      }

      // The translations are written again from scratch: the ones it had go
      // (with the Spanish one, if it was emptied), the ones sent are added.
      await tx.delete(table.translations).where(eq(table.translationTermId, term.id));
      await insertTranslations(tx, input.kind, term.id, input.translations);
      if (input.kind === "rooms") {
        await tx
          .update(rooms)
          .set({ coverMediaId: input.coverMediaId })
          .where(eq(rooms.id, term.id));
      }
      return { saved: { key: input.key } };
    });
  } catch (error) {
    return failed(error, input.kind, "Could not save a taxonomy term:");
  }

  if (outcome?.saved) {
    revalidateTaxonomy();
  }
  return outcome;
}

export type MoveTermState = {
  // Where the term went, and its place now, from 1: the buttons put the
  // focus back on it, and a screen reader announces its new place.
  moved?: { key: string; direction: MoveDirection; position: number; total: number };
  // A key of Studio.taxonomy.move.errors.
  error?: "moveFailed";
} | null;

// "Subir" and "Bajar": moves a room or category one place in its list, the
// order of the site's menus, filters and the home page's rooms.
export async function moveTerm(
  _previousState: MoveTermState,
  formData: FormData,
): Promise<MoveTermState> {
  await requireRole("editor", "/studio/taxonomy");

  const parsed = moveTermSchema.safeParse({
    kind: formData.get("kind"),
    key: formData.get("key"),
    direction: formData.get("direction"),
  });
  if (!parsed.success) {
    return { error: "moveFailed" };
  }
  const { kind, key, direction } = parsed.data;
  const table = TERM_TABLES[kind];

  let moved: { position: number; total: number } | null;
  try {
    moved = await db.transaction(async (tx) => {
      // The whole list, locked until it is numbered again: two moves at
      // once take turns, and each one starts from the order the other left.
      const rows = await tx
        .select({ id: table.terms.id, key: table.terms.key })
        .from(table.terms)
        .orderBy(asc(table.terms.sortOrder), asc(table.terms.id))
        .for("update");

      const order = moveKey(
        rows.map((row) => row.key),
        key,
        direction,
      );
      if (order === null) {
        return null;
      }

      // Numbered again from 1, every row: the gaps a deleted term leaves,
      // and any tie, go away.
      const ids = new Map(rows.map((row) => [row.key, row.id]));
      for (const [index, termKey] of order.entries()) {
        await tx
          .update(table.terms)
          .set({ sortOrder: index + 1 })
          .where(eq(table.terms.id, ids.get(termKey) ?? -1));
      }
      return { position: order.indexOf(key) + 1, total: order.length };
    });
  } catch (error) {
    console.error("Could not move a taxonomy term:", error);
    return { error: "moveFailed" };
  }

  // The term is already first or last, or no longer exists: the page is
  // out of date. It is rendered again, with the list as it is.
  if (moved === null) {
    refresh();
    return { error: "moveFailed" };
  }

  revalidateTaxonomy();
  return { moved: { key, direction, ...moved } };
}

export type DeleteTermState = { error: "inUse" | "notFound" | "deleteFailed" } | null;

// The notice the tab shows after a delete: "Espacio eliminado"…
const DELETED_FLASHES = {
  rooms: "roomDeleted",
  categories: "categoryDeleted",
  tags: "tagDeleted",
} as const satisfies Record<TermKind, Flash>;

// Deletes a term with its translations, then goes back to its tab with a
// notice. Only a term no article uses, whatever the article's status.
export async function deleteTerm(
  _previousState: DeleteTermState,
  formData: FormData,
): Promise<DeleteTermState> {
  await requireRole("editor", "/studio/taxonomy");

  const parsed = termRefSchema.safeParse({ kind: formData.get("kind"), key: formData.get("key") });
  if (!parsed.success) {
    return { error: "notFound" };
  }
  const { kind, key } = parsed.data;
  const table = TERM_TABLES[kind];

  let deleted: { id: number }[];
  try {
    // One statement, no check before it: the links of articles to a term
    // are foreign keys with ON DELETE RESTRICT (post_rooms, post_tags,
    // posts.category_id), so Postgres refuses to delete a term in use, even
    // one an article took a moment ago. Its translations go with it (ON
    // DELETE CASCADE). A room's photo stays in the library.
    deleted = await db
      .delete(table.terms)
      .where(eq(table.terms.key, key))
      .returning({ id: table.terms.id });
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      // The panel only offers "Eliminar" for a term no article uses: an
      // article took it after the page was rendered. Rendered again, the
      // panel lists it.
      refresh();
      return { error: "inUse" };
    }
    console.error("Could not delete a taxonomy term:", error);
    return { error: "deleteFailed" };
  }

  if (deleted.length === 0) {
    return { error: "notFound" };
  }

  revalidateTaxonomy();
  await setFlash(DELETED_FLASHES[kind]);
  // replace: the closed panel leaves the history, so Back does not open it
  // again on a term that no longer exists.
  redirect(taxonomyHref({ kind }), RedirectType.replace);
}

// The answer to a form Zod turned down. An invalid kind has no field to
// show its error next to: the form cannot send one, so it is a tampered
// request, and gets the generic error.
function invalid(error: Parameters<typeof termErrors>[0]): TermFormState {
  const fieldErrors = termErrors(error);
  return Object.keys(fieldErrors).length > 0 ? { fieldErrors } : { error: "saveFailed" };
}

// The answer to a save that threw. Two saves that race for the same key or
// slug pass findTaken() at the same time, and the unique constraint turns
// the second one down: Any can try again, and this time see why.
function failed(error: unknown, kind: TermKind, message: string): TermFormState {
  const table = TERM_TABLES[kind];
  if (isUniqueViolation(error, table.keyUnique) || isUniqueViolation(error, table.slugUnique)) {
    return { error: "conflict" };
  }
  console.error(message, error);
  return { error: "saveFailed" };
}

// The key and the slugs of the input that another term of its kind already
// uses, as errors next to their fields; null when there are none. termId:
// the term being saved, which may keep its own; null for a new one. The
// unique constraints would turn the write down anyway, with an error that
// says nothing to Any; this says which field to change.
async function findTaken(
  tx: Transaction,
  input: TermInput,
  termId: number | null,
): Promise<TermFormErrors | null> {
  const table = TERM_TABLES[input.kind];
  const errors: TermFormErrors = {};

  if (termId === null && (await tx.$count(table.terms, eq(table.terms.key, input.key))) > 0) {
    errors.key = "keyTaken";
  }

  for (const [locale, translation] of translationEntries(input.translations)) {
    const taken = await tx.$count(
      table.translations,
      and(
        eq(table.translations.locale, locale),
        eq(table.translations.slug, translation.slug),
        termId === null ? undefined : ne(table.translationTermId, termId),
      ),
    );
    if (taken > 0) {
      errors[TRANSLATION_FIELDS[locale].slug] = "termSlugTaken";
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

// Whether the image chosen as a room's photo is still in the library. The
// foreign key would refuse it anyway, as a generic error. true when no image
// was chosen.
async function imageExists(tx: Transaction, mediaId: number | null): Promise<boolean> {
  return mediaId === null || (await tx.$count(media, eq(media.id, mediaId))) > 0;
}

// Whether a published article uses the term.
async function hasPublishedPosts(tx: Transaction, kind: TermKind, termId: number) {
  const table = TERM_TABLES[kind];
  const count = await tx.$count(
    posts,
    and(
      eq(posts.status, "published"),
      inArray(
        posts.id,
        tx.select({ id: table.linkPostId }).from(table.links).where(eq(table.linkTermId, termId)),
      ),
    ),
  );
  return count > 0;
}

async function findTranslations(
  tx: Transaction,
  kind: TermKind,
  termId: number,
): Promise<Partial<Record<Locale, TermTranslation>>> {
  const table = TERM_TABLES[kind];
  const rows = await tx
    .select({
      locale: table.translations.locale,
      name: table.translations.name,
      slug: table.translations.slug,
    })
    .from(table.translations)
    .where(eq(table.translationTermId, termId));
  return Object.fromEntries(rows.map(({ locale, name, slug }) => [locale, { name, slug }]));
}

// The term's row. A room or category goes after the last one of its list:
// the next number is read in the same statement that inserts.
async function insertTerm(tx: Transaction, input: TermInput): Promise<number> {
  switch (input.kind) {
    case "rooms": {
      const [room] = await tx
        .insert(rooms)
        .values({
          key: input.key,
          coverMediaId: input.coverMediaId,
          sortOrder: sql`(select coalesce(max(${rooms.sortOrder}), 0) + 1 from ${rooms})`,
        })
        .returning({ id: rooms.id });
      return room.id;
    }
    case "categories": {
      const [category] = await tx
        .insert(categories)
        .values({
          key: input.key,
          sortOrder: sql`(select coalesce(max(${categories.sortOrder}), 0) + 1 from ${categories})`,
        })
        .returning({ id: categories.id });
      return category.id;
    }
    case "tags": {
      const [tag] = await tx.insert(tags).values({ key: input.key }).returning({ id: tags.id });
      return tag.id;
    }
  }
}

// One row per language. A switch, not TERM_TABLES: the column that points to
// the term has another name in each table.
async function insertTranslations(
  tx: Transaction,
  kind: TermKind,
  termId: number,
  translations: TermTranslations,
): Promise<void> {
  const rows = translationEntries(translations).map(([locale, { name, slug }]) => ({
    locale,
    name,
    slug,
  }));

  switch (kind) {
    case "rooms":
      await tx.insert(roomTranslations).values(rows.map((row) => ({ roomId: termId, ...row })));
      return;
    case "categories":
      await tx
        .insert(categoryTranslations)
        .values(rows.map((row) => ({ categoryId: termId, ...row })));
      return;
    case "tags":
      await tx.insert(tagTranslations).values(rows.map((row) => ({ tagId: termId, ...row })));
      return;
  }
}

function translationEntries(translations: TermTranslations): [Locale, TermTranslation][] {
  return Object.entries(translations).filter(
    (entry): entry is [Locale, TermTranslation] => entry[1] !== undefined,
  );
}
