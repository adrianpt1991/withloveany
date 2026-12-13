import "server-only";
import type { Locale } from "next-intl";
import { categories, rooms, seasons } from "@/content/sample/taxonomy";
import { routing } from "@/i18n/routing";
import type {
  LocalizedRoom,
  LocalizedSeason,
  LocalizedTerm,
  TaxonomyTerm,
} from "@/lib/content/types";

// Phase 1 reads the sample data. In phase 2 these functions query Postgres
// and keep the same signatures.

// Generic over the term type, so the key keeps its type: a season's key stays
// a Season instead of widening to string.
export function localizeTerm<T extends TaxonomyTerm>(
  term: T,
  locale: Locale,
): LocalizedTerm & Pick<T, "key"> {
  const { name, slug } = term.translations[locale];
  return { key: term.key, name, slug };
}

export async function getSeasons(locale: Locale): Promise<LocalizedSeason[]> {
  return seasons.map((season) => localizeTerm(season, locale));
}

export async function getRooms(locale: Locale): Promise<LocalizedRoom[]> {
  return rooms.map((room) => ({ ...localizeTerm(room, locale), coverImage: room.coverImage }));
}

export async function getCategories(locale: Locale): Promise<LocalizedTerm[]> {
  return categories.map((category) => localizeTerm(category, locale));
}

export async function getSeasonBySlug(
  locale: Locale,
  slug: string,
): Promise<LocalizedSeason | null> {
  const season = seasons.find((item) => item.translations[locale].slug === slug);
  return season ? localizeTerm(season, locale) : null;
}

export async function getRoomBySlug(locale: Locale, slug: string): Promise<LocalizedTerm | null> {
  const room = rooms.find((item) => item.translations[locale].slug === slug);
  return room ? localizeTerm(room, locale) : null;
}

export async function getCategoryBySlug(
  locale: Locale,
  slug: string,
): Promise<LocalizedTerm | null> {
  const category = categories.find((item) => item.translations[locale].slug === slug);
  return category ? localizeTerm(category, locale) : null;
}

// The slug of a term in every locale, e.g. { en: "autumn", es: "otono" }, for
// the hreflang links of its page.
export async function getSeasonSlugs(key: string): Promise<Record<Locale, string>> {
  return slugsByLocale(findByKey(seasons, key));
}

export async function getRoomSlugs(key: string): Promise<Record<Locale, string>> {
  return slugsByLocale(findByKey(rooms, key));
}

export async function getCategorySlugs(key: string): Promise<Record<Locale, string>> {
  return slugsByLocale(findByKey(categories, key));
}

// Callers pass a key they got from this module, so a miss is a bug: fail loudly.
function findByKey<T extends TaxonomyTerm>(terms: T[], key: string): T {
  const term = terms.find((item) => item.key === key);
  if (!term) {
    throw new Error(`Unknown taxonomy key "${key}"`);
  }
  return term;
}

function slugsByLocale(term: TaxonomyTerm): Record<Locale, string> {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, term.translations[locale].slug]),
  ) as Record<Locale, string>;
}
