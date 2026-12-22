import NextLink from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { routing } from "@/i18n/routing";
import type { LocalizedPaths } from "@/lib/localized-paths";

// min-h-11 gives the link a 44 px touch area without changing how it looks.
const linkStyles =
  "inline-flex min-h-11 items-center underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

// "Also available in Español": a link to each translation of the page,
// an article most of the time. Renders nothing when it exists only in the
// current locale.
//
// The paths already carry their locale prefix, so the link uses next/link
// (see the language switcher). hrefLang tells the browser and crawlers the
// language of the page it opens; lang marks the language's name, which is
// written in that language, so a screen reader pronounces it correctly.
export async function TranslationLink({
  paths,
  className,
}: {
  paths: LocalizedPaths;
  className?: string;
}) {
  const locale = await getLocale();
  const t = await getTranslations("Languages");

  return routing.locales.map((item) => {
    const path = paths[item];
    if (item === locale || !path) {
      return null;
    }

    return (
      <Eyebrow key={item} className={className}>
        <NextLink href={path} hrefLang={item} className={linkStyles}>
          {/* One flex item: a flex container would drop the space between
              the text and the language's name. */}
          <span>
            {t.rich("availableIn", {
              name: t(item),
              language: (chunks: ReactNode) => <span lang={item}>{chunks}</span>,
            })}
          </span>
        </NextLink>
      </Eyebrow>
    );
  });
}
