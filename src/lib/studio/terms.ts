import "server-only";
import { asc, count, desc, eq, inArray, isNotNull } from "drizzle-orm";
import type { Locale } from "next-intl";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import {
  categories,
  CATEGORY_KEY_UNIQUE,
  CATEGORY_SLUG_UNIQUE,
  categoryTranslations,
  media,
  postRooms,
  posts,
  postTags,
  ROOM_KEY_UNIQUE,
  ROOM_SLUG_UNIQUE,
  rooms,
  roomTranslations,
  TAG_KEY_UNIQUE,
  TAG_SLUG_UNIQUE,
  tags,
  tagTranslations,
} from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import type { TermKind, TermTranslation } from "@/lib/validation/taxonomy";
import { STUDIO_IMAGE_COLUMNS } from "./media";
import type { StudioImage } from "./media-list";
import { withTitles } from "./posts";
import { type StudioTerm, type StudioTermDetail, termDisplayName } from "./taxonomy-list";

// Rooms, categories and tags as /studio/taxonomy edits them. As the rest of
// the studio, nothing here is cached: each request reads the database as it
// is. The Server Actions that change them are in term-actions.ts.

// The tables behind each kind of term, how an article links to one of them
// (through post_rooms or post_tags, or with its own category_id), and the
// unique constraints on its keys and slugs. The three kinds have the same
// shape, so a query written once over this map serves all of them.
export const TERM_TABLES = {
  rooms: {
    terms: rooms,
    translations: roomTranslations,
    translationTermId: roomTranslations.roomId,
    links: postRooms,
    linkTermId: postRooms.roomId,
    linkPostId: postRooms.postId,
    keyUnique: ROOM_KEY_UNIQUE,
    slugUnique: ROOM_SLUG_UNIQUE,
  },
  categories: {
    terms: categories,
    translations: categoryTranslations,
    translationTermId: categoryTranslations.categoryId,
    links: posts,
    linkTermId: posts.categoryId,
    linkPostId: posts.id,
    keyUnique: CATEGORY_KEY_UNIQUE,
    slugUnique: CATEGORY_SLUG_UNIQUE,
  },
  tags: {
    terms: tags,
    translations: tagTranslations,
    translationTermId: tagTranslations.tagId,
    links: postTags,
    linkTermId: postTags.tagId,
    linkPostId: postTags.postId,
    keyUnique: TAG_KEY_UNIQUE,
    slugUnique: TAG_SLUG_UNIQUE,
  },
} as const;

// The terms of one kind, for its tab: rooms and categories in the site's
// order, tags alphabetically by the name the list shows. Three queries at
// once (the terms, their translations, how many articles use each), joined
// here.
export async function getStudioTerms(kind: TermKind): Promise<StudioTerm[]> {
  await requireRole("editor", "/studio/taxonomy");
  const table = TERM_TABLES[kind];

  const [termRows, translationRows, countRows] = await Promise.all([
    db
      .select({ id: table.terms.id, key: table.terms.key })
      .from(table.terms)
      .orderBy(...termOrder(kind)),
    db
      .select({
        termId: table.translationTermId,
        locale: table.translations.locale,
        name: table.translations.name,
        slug: table.translations.slug,
      })
      .from(table.translations),
    db
      .select({ termId: table.linkTermId, count: count() })
      .from(table.links)
      // A draft may have no category yet.
      .where(isNotNull(table.linkTermId))
      .groupBy(table.linkTermId),
  ]);

  const translationsByTerm = Map.groupBy(translationRows, (row) => row.termId);
  const counts = new Map(countRows.map((row) => [row.termId, row.count]));
  const terms = termRows.map((term) => ({
    key: term.key,
    translations: toTranslations(translationsByTerm.get(term.id) ?? []),
    postCount: counts.get(term.id) ?? 0,
  }));

  if (kind !== "tags") {
    return terms;
  }
  const collator = new Intl.Collator(siteConfig.studioLocale);
  const nameOf = (term: StudioTerm) => termDisplayName(term, siteConfig.studioLocale).name;
  return terms.toSorted((a, b) => collator.compare(nameOf(a), nameOf(b)));
}

// One term for the side panel: its translations, a room's photo, and the
// articles that use it. null when no term of this kind has the key.
export async function getStudioTermDetail(
  kind: TermKind,
  key: string,
): Promise<StudioTermDetail | null> {
  await requireRole("editor", "/studio/taxonomy");
  const table = TERM_TABLES[kind];

  const [term] = await db
    .select({ id: table.terms.id })
    .from(table.terms)
    .where(eq(table.terms.key, key));
  if (!term) {
    return null;
  }

  const [translationRows, postRows, cover] = await Promise.all([
    db
      .select({
        locale: table.translations.locale,
        name: table.translations.name,
        slug: table.translations.slug,
      })
      .from(table.translations)
      .where(eq(table.translationTermId, term.id)),
    db
      .select({ id: posts.id, status: posts.status, updatedAt: posts.updatedAt })
      .from(posts)
      .where(
        inArray(
          posts.id,
          db
            .select({ id: table.linkPostId })
            .from(table.links)
            .where(eq(table.linkTermId, term.id)),
        ),
      )
      .orderBy(desc(posts.updatedAt)),
    kind === "rooms" ? findRoomCover(term.id) : null,
  ]);

  const usages = (await withTitles(postRows)).map((post) => ({
    postId: post.id,
    title: post.title,
    status: post.status,
  }));

  return {
    key,
    translations: toTranslations(translationRows),
    postCount: usages.length,
    cover,
    usages,
    slugLocked: usages.some((usage) => usage.status === "published"),
  };
}

// ORDER BY for a kind's list. Tags are sorted by name afterwards, in
// getStudioTerms; the id only gives them a stable order before that.
function termOrder(kind: TermKind) {
  switch (kind) {
    case "rooms":
      return [asc(rooms.sortOrder), asc(rooms.id)];
    case "categories":
      return [asc(categories.sortOrder), asc(categories.id)];
    case "tags":
      return [asc(tags.id)];
  }
}

async function findRoomCover(roomId: number): Promise<StudioImage | null> {
  const [image] = await db
    .select(STUDIO_IMAGE_COLUMNS)
    .from(rooms)
    .innerJoin(media, eq(media.id, rooms.coverMediaId))
    .where(eq(rooms.id, roomId));
  return image ?? null;
}

function toTranslations(
  rows: { locale: Locale; name: string; slug: string }[],
): Partial<Record<Locale, TermTranslation>> {
  return Object.fromEntries(rows.map(({ locale, name, slug }) => [locale, { name, slug }]));
}
