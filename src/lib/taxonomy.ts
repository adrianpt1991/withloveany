import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "next-intl";
import { SEASONS, type Season } from "@/config/site";
import { db } from "@/db";
import {
  categories,
  categoryTranslations,
  media,
  rooms,
  roomTranslations,
  seasons,
  seasonTranslations,
} from "@/db/schema";
import { routing } from "@/i18n/routing";
import { TAXONOMY_TAG } from "@/lib/cache-tags";
import type { LocalizedRoom, LocalizedSeason, LocalizedTerm } from "@/lib/content/types";

// Seasons, rooms and categories read from Postgres, with their name and slug
// in one locale. A term not translated into that locale is left out.
//
// "use cache" stores a function's result, keyed by its arguments, so the pages
// that list terms can be prerendered. Like the posts (see src/lib/posts.ts),
// results are kept for up to 30 days and refreshed sooner through their tag.

export async function getSeasons(locale: Locale): Promise<LocalizedSeason[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  // The season_key enum sorts in calendar order.
  return seasonsIn(locale).orderBy(asc(seasons.key));
}

export async function getRooms(locale: Locale): Promise<LocalizedRoom[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  // In the order chosen in /studio/taxonomy; the id breaks ties.
  return db
    .select({
      key: rooms.key,
      name: roomTranslations.name,
      slug: roomTranslations.slug,
      // A nested object from a LEFT JOIN: Drizzle returns null when the room
      // has no photo.
      coverImage: {
        src: media.url,
        width: media.width,
        height: media.height,
        focalX: media.focalX,
        focalY: media.focalY,
      },
    })
    .from(rooms)
    .innerJoin(
      roomTranslations,
      and(eq(roomTranslations.roomId, rooms.id), eq(roomTranslations.locale, locale)),
    )
    .leftJoin(media, eq(media.id, rooms.coverMediaId))
    .orderBy(asc(rooms.sortOrder), asc(rooms.id));
}

export async function getCategories(locale: Locale): Promise<LocalizedTerm[]> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  // As for rooms.
  return categoriesIn(locale).orderBy(asc(categories.sortOrder), asc(categories.id));
}

export async function getSeasonBySlug(
  locale: Locale,
  slug: string,
): Promise<LocalizedSeason | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  const [season] = await seasonsIn(locale).where(eq(seasonTranslations.slug, slug)).limit(1);
  return season ?? null;
}

export async function getRoomBySlug(locale: Locale, slug: string): Promise<LocalizedTerm | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  const [room] = await roomsIn(locale).where(eq(roomTranslations.slug, slug)).limit(1);
  return room ?? null;
}

export async function getCategoryBySlug(
  locale: Locale,
  slug: string,
): Promise<LocalizedTerm | null> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  const [category] = await categoriesIn(locale).where(eq(categoryTranslations.slug, slug)).limit(1);
  return category ?? null;
}

// The slug of a term in every locale, e.g. { en: "autumn", es: "otono" }, for
// the hreflang links of its page.
export async function getSeasonSlugs(key: string): Promise<Record<Locale, string>> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  // Checked first: Postgres rejects a value outside the season_key enum.
  if (!isSeason(key)) {
    throw new Error(`Unknown taxonomy key "${key}"`);
  }
  const rows = await db
    .select({ locale: seasonTranslations.locale, slug: seasonTranslations.slug })
    .from(seasonTranslations)
    .innerJoin(seasons, eq(seasons.id, seasonTranslations.seasonId))
    .where(eq(seasons.key, key));
  return slugsByLocale(key, rows);
}

export async function getRoomSlugs(key: string): Promise<Record<Locale, string>> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  const rows = await db
    .select({ locale: roomTranslations.locale, slug: roomTranslations.slug })
    .from(roomTranslations)
    .innerJoin(rooms, eq(rooms.id, roomTranslations.roomId))
    .where(eq(rooms.key, key));
  return slugsByLocale(key, rows);
}

export async function getCategorySlugs(key: string): Promise<Record<Locale, string>> {
  "use cache";
  cacheLife("max");
  cacheTag(TAXONOMY_TAG);
  const rows = await db
    .select({ locale: categoryTranslations.locale, slug: categoryTranslations.slug })
    .from(categoryTranslations)
    .innerJoin(categories, eq(categories.id, categoryTranslations.categoryId))
    .where(eq(categories.key, key));
  return slugsByLocale(key, rows);
}

// Each term with its translation in `locale`. The callers add the order or
// the slug to look up.
function seasonsIn(locale: Locale) {
  return db
    .select({ key: seasons.key, name: seasonTranslations.name, slug: seasonTranslations.slug })
    .from(seasons)
    .innerJoin(
      seasonTranslations,
      and(eq(seasonTranslations.seasonId, seasons.id), eq(seasonTranslations.locale, locale)),
    );
}

function roomsIn(locale: Locale) {
  return db
    .select({ key: rooms.key, name: roomTranslations.name, slug: roomTranslations.slug })
    .from(rooms)
    .innerJoin(
      roomTranslations,
      and(eq(roomTranslations.roomId, rooms.id), eq(roomTranslations.locale, locale)),
    );
}

function categoriesIn(locale: Locale) {
  return db
    .select({
      key: categories.key,
      name: categoryTranslations.name,
      slug: categoryTranslations.slug,
    })
    .from(categories)
    .innerJoin(
      categoryTranslations,
      and(
        eq(categoryTranslations.categoryId, categories.id),
        eq(categoryTranslations.locale, locale),
      ),
    );
}

function isSeason(key: string): key is Season {
  return SEASONS.some((season) => season === key);
}

// Callers pass a key they got from this module, so a missing key or locale is
// a bug: fail loudly.
function slugsByLocale(
  key: string,
  rows: { locale: Locale; slug: string }[],
): Record<Locale, string> {
  if (rows.length === 0) {
    throw new Error(`Unknown taxonomy key "${key}"`);
  }
  return Object.fromEntries(
    routing.locales.map((locale) => {
      const row = rows.find((item) => item.locale === locale);
      if (!row) {
        throw new Error(`Taxonomy term "${key}" has no translation in "${locale}"`);
      }
      return [locale, row.slug];
    }),
  ) as Record<Locale, string>;
}
