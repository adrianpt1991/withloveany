import type { Locale } from "next-intl";
import { getFormatter, getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type PostLocalesProps = {
  // In the site's order (en, es).
  locales: Locale[];
  className?: string;
};

// The languages a post exists in: "EN · ES" on screen, the languages' names
// for screen readers.
export async function PostLocales({ locales, className }: PostLocalesProps) {
  const locale = siteConfig.studioLocale;
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Languages" }),
    getFormatter({ locale }),
  ]);

  return (
    <span className={cn("text-xs font-medium tracking-wide text-muted-foreground", className)}>
      <span aria-hidden="true">{locales.map((code) => code.toUpperCase()).join(" · ")}</span>
      <span className="sr-only">{format.list(locales.map((code) => t(code)))}</span>
    </span>
  );
}
