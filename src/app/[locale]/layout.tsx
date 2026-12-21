import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { siteConfig, titleTemplate } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/env";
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

  return (
    <html lang={locale} data-season={siteConfig.activeSeason} className={fontVariables}>
      <body className="antialiased">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
