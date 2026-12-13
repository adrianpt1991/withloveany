import type { Locale } from "next-intl";
import { getPathname } from "./navigation";
import { routing } from "./routing";

// The canonical URL and hreflang links of a page that exists in every locale.
// `hrefFor` gives its href in each locale, since a slug may change between
// them: for a season, /seasons/autumn and /es/seasons/otono. x-default, for
// readers whose language matches none of them, is the default locale's.
export function localizedAlternates(locale: Locale, hrefFor: (locale: Locale) => string) {
  const languages: Record<string, string> = {};
  for (const item of routing.locales) {
    languages[item] = getPathname({ locale: item, href: hrefFor(item) });
  }
  languages["x-default"] = languages[routing.defaultLocale];

  return { canonical: languages[locale], languages };
}
