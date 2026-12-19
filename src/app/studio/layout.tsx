import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { getSiteUrl } from "@/lib/env";
import { fontVariables } from "../fonts";
import "../globals.css";

// The studio, Any's private panel, has its own root layout: it lives outside
// [locale], with no language prefix and without the site's header and footer.
// Moving between the site and the studio reloads the page.
//
// Nothing here checks the session: a layout does not run again on every
// navigation. Each studio page calls requireRole() (src/lib/auth/session.ts).

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  // Private: nothing here for search engines.
  robots: { index: false, follow: false },
};

export default async function StudioLayout({ children }: LayoutProps<"/studio">) {
  // The default language for now: see src/i18n/request.ts.
  const locale = await getLocale();

  return (
    <html lang={locale} data-season={siteConfig.activeSeason} className={fontVariables}>
      <body className="antialiased">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
