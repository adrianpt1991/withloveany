import type { Locale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { PostStatus } from "@/lib/content/types";

// Pure helpers for the studio's dashboard: they shape what the queries in
// dashboard.ts return. No database here, so the tests can run them.

// How many posts each status has, with 0 for the statuses no post has: the
// query only returns the statuses it finds.
export function toStatusCounts(
  rows: { status: PostStatus; count: number }[],
): Record<PostStatus, number> {
  const counts: Record<PostStatus, number> = { draft: 0, scheduled: 0, published: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
  }
  return counts;
}

// A post with its title and languages: what the dashboard lists, and the
// base of the list's rows and of the article's page.
export type PostSummary = {
  id: string;
  // null when no translation has a title yet.
  title: string | null;
  status: PostStatus;
  // The languages the post exists in, in the site's order (en, es).
  locales: Locale[];
  updatedAt: Date;
};

export type PostRow = Pick<PostSummary, "id" | "status" | "updatedAt">;
export type TranslationRow = { locale: Locale; title: string };

// Joins a post with its translations, given in any order. The title is the
// default language's (English); if it is missing or blank, the first other
// language's that has one.
//
// Generic: a row with more fields than PostRow (the list's author and
// season) keeps them, and so does its type.
export function summarizePost<T extends PostRow>(
  post: T,
  translations: TranslationRow[],
): T & Pick<PostSummary, "title" | "locales"> {
  const locales = routing.locales.filter((locale) =>
    translations.some((translation) => translation.locale === locale),
  );
  const titleOrder = [
    routing.defaultLocale,
    ...locales.filter((locale) => locale !== routing.defaultLocale),
  ];
  const title = titleOrder
    .map((locale) => translations.find((translation) => translation.locale === locale))
    .find((translation) => translation?.title.trim())?.title;

  return { ...post, title: title ?? null, locales };
}
