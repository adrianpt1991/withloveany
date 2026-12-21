import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { UserMenu, UserMenuPlaceholder } from "@/components/auth/user-menu";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import { getSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { getNavItems } from "./nav-items";

// min-h-11 gives each link a 44 px touch area without changing how it looks.
const linkStyles = eyebrowStyles(
  "inherit",
  "inline-flex min-h-11 items-center text-espresso transition-colors hover:text-accent",
);

export async function SiteHeader() {
  const t = await getTranslations("Header");
  const [navItems, { spanishPublished }] = await Promise.all([
    getNavItems(await getLocale()),
    getSiteSettings(),
  ]);

  return (
    <header className="border-b border-sand">
      <Container className="grid h-19 grid-cols-[1fr_auto_1fr] items-center lg:h-28">
        <div className="flex items-center">
          {/* MobileNav is a Client Component and cannot read the taxonomy
              or the settings, which are server-only, so it receives the
              items already built and whether to offer the switcher. */}
          <MobileNav items={navItems} showLanguageSwitcher={spanishPublished} />

          <nav aria-label={t("mainNav")} className="hidden lg:block">
            <ul className="flex gap-8">
              {navItems.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={linkStyles}>
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Link href="/" className="flex flex-col items-center">
          <Logo />
        </Link>

        <div className="flex items-center justify-end gap-8">
          {spanishPublished && <LanguageSwitcher className="hidden lg:flex" />}

          <Link
            href={{ pathname: "/", hash: "newsletter" }}
            className={cn(linkStyles, "hidden lg:inline-flex")}
          >
            {t("newsletter")}
          </Link>

          {/* The session is only known in the browser. Next.js prerenders
              the fallback, an invisible placeholder, into the static HTML,
              so the rest of the header and the page stay static. */}
          <Suspense fallback={<UserMenuPlaceholder />}>
            <UserMenu />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
