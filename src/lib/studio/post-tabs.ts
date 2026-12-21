import { hasLocale, type Locale } from "next-intl";
import { routing } from "@/i18n/routing";

// The language tabs of an article's page in the studio. The tab lives in the
// URL, as the list's filters do: /studio/posts/[id] is English, and
// /studio/posts/[id]?lang=es is Spanish. A reload, or Back, opens the same
// tab. Pure code, so the tests can run it.

type SearchParams = Record<string, string | string[] | undefined>;

// The tab a URL asks for. Anything else (?lang=fr, ?lang=en&lang=es) opens
// the default language's.
export function parsePostTab(searchParams: SearchParams): Locale {
  const { lang } = searchParams;
  return typeof lang === "string" && hasLocale(routing.locales, lang)
    ? lang
    : routing.defaultLocale;
}

// The URL of a tab, without ?lang= for the default language.
export function postTabHref(postId: string, locale: Locale): string {
  const path = `/studio/posts/${postId}`;
  return locale === routing.defaultLocale ? path : `${path}?lang=${locale}`;
}
