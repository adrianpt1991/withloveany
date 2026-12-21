import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import {
  categories,
  categoryTranslations,
  rooms,
  roomTranslations,
  seasons,
  seasonTranslations,
  tags,
  tagTranslations,
} from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import type { PostSettings } from "@/lib/validation/post";
import { idsForKeys, type PostSettingsErrors } from "./post-settings";

// The taxonomy as the studio uses it. Unlike src/lib/taxonomy.ts, which
// serves the public site, nothing here is cached: the studio always works
// with the terms as they are in the database.

export type TaxonomyOption = { key: string; name: string };

export type TaxonomyOptions = {
  seasons: TaxonomyOption[];
  rooms: TaxonomyOption[];
  categories: TaxonomyOption[];
  tags: TaxonomyOption[];
};

// Every term, named in the studio's language: the choices of an article's
// settings form.
export async function getTaxonomyOptions(): Promise<TaxonomyOptions> {
  await requireRole("editor", "/studio/posts");
  const locale = siteConfig.studioLocale;

  // LEFT JOINs: a term without a name in the studio's language still
  // appears, with its key. Leaving it out would remove it from an article
  // that has it the next time the article's settings are saved.
  const [seasonRows, roomRows, categoryRows, tagRows] = await Promise.all([
    db
      .select({ key: seasons.key, name: seasonTranslations.name })
      .from(seasons)
      .leftJoin(
        seasonTranslations,
        and(eq(seasonTranslations.seasonId, seasons.id), eq(seasonTranslations.locale, locale)),
      )
      // The season_key enum sorts in calendar order.
      .orderBy(asc(seasons.key)),
    db
      .select({ key: rooms.key, name: roomTranslations.name })
      .from(rooms)
      .leftJoin(
        roomTranslations,
        and(eq(roomTranslations.roomId, rooms.id), eq(roomTranslations.locale, locale)),
      )
      // The site's order (sort_order), as in src/lib/taxonomy.ts.
      .orderBy(asc(rooms.sortOrder), asc(rooms.id)),
    db
      .select({ key: categories.key, name: categoryTranslations.name })
      .from(categories)
      .leftJoin(
        categoryTranslations,
        and(
          eq(categoryTranslations.categoryId, categories.id),
          eq(categoryTranslations.locale, locale),
        ),
      )
      .orderBy(asc(categories.sortOrder), asc(categories.id)),
    // Tags have no natural order: alphabetical, so a tag is easy to find.
    db
      .select({ key: tags.key, name: tagTranslations.name })
      .from(tags)
      .leftJoin(
        tagTranslations,
        and(eq(tagTranslations.tagId, tags.id), eq(tagTranslations.locale, locale)),
      )
      .orderBy(asc(tagTranslations.name), asc(tags.key)),
  ]);

  return {
    seasons: withNames(seasonRows),
    rooms: withNames(roomRows),
    categories: withNames(categoryRows),
    tags: withNames(tagRows),
  };
}

function withNames(rows: { key: string; name: string | null }[]): TaxonomyOption[] {
  return rows.map(({ key, name }) => ({ key, name: name ?? key }));
}

// The ids behind an article's settings, ready to save.
export type SettingsTermIds = {
  // null: all year.
  seasonId: number | null;
  categoryId: number;
  // In the order of the form.
  roomIds: number[];
  tagIds: number[];
};

// Looks up the terms of valid settings: Zod has checked the shape of their
// keys, and only the database knows which exist right now. Rooms, categories
// and tags are edited from the studio, so a key can disappear while a form
// that shows it is open, and a tampered request can send a well-formed key
// that never existed. Either way, the field gets an error.
//
// Only for savePostSettings, which checks the role before calling it.
export async function findSettingsTerms(
  settings: PostSettings,
): Promise<{ ids: SettingsTermIds } | { errors: PostSettingsErrors }> {
  const seasonKeys = settings.season === null ? [] : [settings.season];

  const [seasonRows, categoryRows, roomRows, tagRows] = await Promise.all([
    db
      .select({ id: seasons.id, key: seasons.key })
      .from(seasons)
      .where(inArray(seasons.key, seasonKeys)),
    db
      .select({ id: categories.id, key: categories.key })
      .from(categories)
      .where(eq(categories.key, settings.categoryKey)),
    db
      .select({ id: rooms.id, key: rooms.key })
      .from(rooms)
      .where(inArray(rooms.key, settings.roomKeys)),
    db.select({ id: tags.id, key: tags.key }).from(tags).where(inArray(tags.key, settings.tagKeys)),
  ]);

  const seasonIds = idsForKeys(seasonKeys, seasonRows);
  const categoryIds = idsForKeys([settings.categoryKey], categoryRows);
  const roomIds = idsForKeys(settings.roomKeys, roomRows);
  const tagIds = idsForKeys(settings.tagKeys, tagRows);

  if (seasonIds === null || categoryIds === null || roomIds === null || tagIds === null) {
    const errors: PostSettingsErrors = {};
    if (seasonIds === null) {
      errors.season = "invalidOption";
    }
    if (categoryIds === null) {
      errors.categoryKey = "invalidOption";
    }
    if (roomIds === null) {
      errors.roomKeys = "invalidOption";
    }
    if (tagIds === null) {
      errors.tagKeys = "invalidOption";
    }
    return { errors };
  }

  return { ids: { seasonId: seasonIds[0] ?? null, categoryId: categoryIds[0], roomIds, tagIds } };
}
