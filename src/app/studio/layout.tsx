import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { SeasonStyles } from "@/components/layout/season-styles";
import { siteConfig, titleTemplate } from "@/config/site";
import { getSiteUrl } from "@/lib/env";
import { getSiteSettings } from "@/lib/site-settings";
import { fontVariables } from "../fonts";
import "./studio.css";

// The studio, Any's private panel, has its own root layout: it lives outside
// [locale], with no language prefix and without the site's header and footer.
// Moving between the site and the studio reloads the page.
//
// Nothing here checks the session: a layout does not run again on every
// navigation. Each studio page calls requireRole() (src/lib/auth/session.ts).
// The studio's frame (sidebar and header) is in (panel)/layout.tsx.

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: siteConfig.name, template: titleTemplate },
  // Private: nothing here for search engines.
  robots: { index: false, follow: false },
};

export default async function StudioLayout({ children }: LayoutProps<"/studio">) {
  // The site's season: its accent colors, for the studio's 404 page, which
  // is the site's (not-found.tsx).
  const { activeSeason } = await getSiteSettings();

  return (
    // The studio's language. Menus and panels render at the end of <body>,
    // outside the frame, and take theirs from here. The 404 page, which is
    // the site's, sets its own (not-found.tsx).
    <html lang={siteConfig.studioLocale} data-season={activeSeason} className={fontVariables}>
      <head>
        <SeasonStyles />
      </head>
      <body className="antialiased">
        {/* Messages in the request's language, the site's default under
            /studio, for the site's components on the 404 page. The frame
            adds its own provider, in the studio's language. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
