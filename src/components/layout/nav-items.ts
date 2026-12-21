import "server-only";
import type { Locale } from "next-intl";
import { getSiteSettings } from "@/lib/site-settings";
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
  const [seasons, settings] = await Promise.all([getSeasons(locale), getSiteSettings()]);
  const activeSeason = seasons.find((season) => season.key === settings.activeSeason);

  return [
    { label: "journal", href: "/journal" },
    { label: "seasons", href: activeSeason ? `/seasons/${activeSeason.slug}` : "/journal" },
    { label: "rooms", href: "/rooms" },
    { label: "about", href: "/about" },
  ];
}
