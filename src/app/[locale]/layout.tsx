import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { SeasonStyles } from "@/components/layout/season-styles";
import { siteConfig, titleTemplate } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/env";
import { getSiteSettings } from "@/lib/site-settings";
import { fontVariables } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    // Relative URLs in metadata (canonical, hreflang, og:image) are resolved
    // against this origin.
    metadataBase: new URL(getSiteUrl()),
    // Pages that set a title get the template; those that set none, like the
    // home page, get the default.
    title: { default: siteConfig.name, template: titleTemplate },
    description: t("description"),
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // The active season, whose accent colors (SeasonStyles) the whole page takes.
  // A cached read (see getSiteSettings): it does not keep the page from being
  // prerendered.
  const { activeSeason } = await getSiteSettings();

  // What the provider holds is sent to the browser with every page, for the
  // Client Components. None of them needs the studio's texts, which are most
  // of the file, or the privacy policy, which only the server renders.
  const messages = { ...(await getMessages()), Privacy: undefined, Studio: undefined };

  return (
    <html lang={locale} data-season={activeSeason} className={fontVariables}>
      <head>
        <SeasonStyles />
      </head>
      <body className="antialiased">
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
