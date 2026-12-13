import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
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
  const navItems = await getNavItems(await getLocale());

  return (
    <header className="border-b border-sand">
      <Container className="grid h-19 grid-cols-[1fr_auto_1fr] items-center lg:h-28">
        <div className="flex items-center">
          {/* MobileNav is a Client Component and cannot read the taxonomy,
              which is server-only, so it receives the items already built. */}
          <MobileNav items={navItems} />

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

        <div className="flex items-center justify-end">
          <div className="hidden gap-8 lg:flex">
            <Link href={{ pathname: "/", hash: "newsletter" }} className={linkStyles}>
              {t("newsletter")}
            </Link>
            <Link href="/sign-in" className={linkStyles}>
              {t("signIn")}
            </Link>
          </div>

          <Link
            href="/sign-in"
            aria-label={t("account")}
            className="flex size-11 items-center justify-center text-espresso transition-colors hover:text-accent lg:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.25}
              strokeLinecap="round"
              aria-hidden="true"
              className="size-5.5"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
            </svg>
          </Link>
        </div>
      </Container>
    </header>
  );
}
