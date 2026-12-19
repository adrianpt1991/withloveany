"use client";

import { useLocale, useTranslations } from "next-intl";
import NextLink from "next/link";
import { Fragment } from "react";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useCurrentPagePaths } from "./localized-paths-context";

type LanguageSwitcherProps = {
  className?: string;
  // Called when a language is chosen, e.g. to close the mobile menu.
  onClick?: () => void;
};

// EN · ES: the current language, then a link to the same page in each other
// one. A page missing in a language links to that language's home page.
//
// The paths already carry their locale prefix, so the links use next/link.
// next-intl's Link with a `locale` prop would add the prefix again, even
// /en, which the proxy then redirects to the unprefixed URL.
export function LanguageSwitcher({ className, onClick }: LanguageSwitcherProps) {
  const locale = useLocale();
  const t = useTranslations("Languages");
  const paths = useCurrentPagePaths();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn(eyebrowStyles("inherit", "flex items-center gap-2 text-espresso"), className)}
    >
      {routing.locales.map((item, index) => (
        <Fragment key={item}>
          {index > 0 && <span aria-hidden="true">·</span>}
          {/* The code is visible; screen readers also hear the language's
              own name, e.g. "ES Español", read in that language. */}
          {item === locale ? (
            <span aria-current="true" lang={item} className="text-accent">
              {item.toUpperCase()}
              <span className="sr-only"> {t(item)}</span>
            </span>
          ) : (
            <NextLink
              href={paths?.[item] ?? getPathname({ locale: item, href: "/" })}
              hrefLang={item}
              lang={item}
              onClick={onClick}
              className="inline-flex min-h-11 items-center transition-colors hover:text-accent"
            >
              {item.toUpperCase()}
              <span className="sr-only"> {t(item)}</span>
            </NextLink>
          )}
        </Fragment>
      ))}
    </div>
  );
}
