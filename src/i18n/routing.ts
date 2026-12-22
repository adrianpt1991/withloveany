import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  // Only the URL decides the language, so nothing would read the cookie that
  // next-intl sets to remember it.
  localeCookie: false,
  // The proxy would send a Link header announcing every locale under the same
  // path, but a post may lack a translation or use another slug in it. Each
  // page declares its languages in its metadata instead.
  alternateLinks: false,
});
