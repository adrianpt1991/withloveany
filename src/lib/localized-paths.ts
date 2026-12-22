import type { Locale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// A public page, named by its route. Pages with a slug pass the slug of each
// locale they exist in, since a slug may change between locales: a season is
// /seasons/autumn in English and /es/seasons/otono in Spanish.
export type PageRef =
  | {
      pathname:
        | "/"
        | "/journal"
        | "/rooms"
        | "/about"
        | "/privacy"
        | "/sign-in"
        | "/account"
        | "/newsletter/confirmed";
    }
  | {
      pathname: "/journal/[slug]" | "/seasons/[slug]" | "/rooms/[slug]" | "/categories/[slug]";
      slugs: Partial<Record<Locale, string>>;
    };

// The path of a page in each locale it exists in, with the locale prefix:
// { en: "/journal/candlelit-corner", es: "/es/journal/rincon-…" }.
export type LocalizedPaths = Partial<Record<Locale, string>>;

// A locale without a slug, such as a post not translated into it, is left out.
export function localizedPaths(page: PageRef): LocalizedPaths {
  const paths: LocalizedPaths = {};

  for (const locale of routing.locales) {
    if (!("slugs" in page)) {
      paths[locale] = getPathname({ locale, href: page.pathname });
      continue;
    }

    const slug = page.slugs[locale];
    if (slug) {
      paths[locale] = getPathname({ locale, href: page.pathname.replace("[slug]", slug) });
    }
  }

  return paths;
}

// The canonical URL and the hreflang links of a page in `locale`, for the
// `alternates` field of its metadata. x-default, for readers whose language
// matches none of them, is the default locale's version, when there is one.
export function localizedAlternates(locale: Locale, paths: LocalizedPaths) {
  const languages: Record<string, string> = { ...paths };
  const defaultPath = paths[routing.defaultLocale];
  if (defaultPath) {
    languages["x-default"] = defaultPath;
  }

  return { canonical: paths[locale], languages };
}
