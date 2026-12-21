import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { siteConfig } from "@/config/site";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const param = await rootParams.locale();
    if (param === undefined) {
      // /studio has its own root layout, without [locale]. The site's pages
      // shown there, such as its 404, use the default language. The studio's
      // interface asks for its own (siteConfig.studioLocale) explicitly, and
      // then `locale` is already set.
      locale = routing.defaultLocale;
    } else if (hasLocale(routing.locales, param)) {
      locale = param;
    } else {
      notFound();
    }
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    // Dates are formatted in this zone, wherever the server runs (Vercel's
    // is UTC). Client Components get it too, through NextIntlClientProvider.
    timeZone: siteConfig.timeZone,
  };
});
