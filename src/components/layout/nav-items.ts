import "server-only";
import type { Locale } from "next-intl";
import { siteConfig } from "@/config/site";
import { getSeasons } from "@/lib/taxonomy";

export type NavItem = {
  // A key of the Header messages.
  label: "journal" | "seasons" | "rooms" | "about";
  href: string;
};

// The main navigation, shared by the header, the mobile menu and the footer.
// Seasons opens the active season's page, whose slug depends on the locale
// (/seasons/autumn, /es/seasons/otono), so the items are built per locale.
export async function getNavItems(locale: Locale): Promise<NavItem[]> {
  const seasons = await getSeasons(locale);
  const activeSeason = seasons.find((season) => season.key === siteConfig.activeSeason);

  return [
    { label: "journal", href: "/journal" },
    { label: "seasons", href: activeSeason ? `/seasons/${activeSeason.slug}` : "/journal" },
    // There is no rooms index page yet.
    { label: "rooms", href: "/journal" },
    { label: "about", href: "/about" },
  ];
}
