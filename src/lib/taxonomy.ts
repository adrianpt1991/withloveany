import "server-only";
import type { Locale } from "next-intl";
import { categories, rooms } from "@/content/sample/taxonomy";
import type { LocalizedTerm, TaxonomyTerm } from "@/lib/content/types";

// Phase 1 reads the sample data. In phase 2 these functions query Postgres
// and keep the same signatures.

export function localizeTerm(term: TaxonomyTerm, locale: Locale): LocalizedTerm {
  const { name, slug } = term.translations[locale];
  return { key: term.key, name, slug };
}

export async function getRooms(locale: Locale): Promise<LocalizedTerm[]> {
  return rooms.map((room) => localizeTerm(room, locale));
}

export async function getCategories(locale: Locale): Promise<LocalizedTerm[]> {
  return categories.map((category) => localizeTerm(category, locale));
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
