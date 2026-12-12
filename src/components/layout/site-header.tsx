import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";

const navItems = [
  { label: "journal", href: "/journal" },
  { label: "seasons", href: "/journal" },
  { label: "rooms", href: "/journal" },
  { label: "about", href: "/about" },
] as const;

const linkStyles = eyebrowStyles("inherit", "text-espresso transition-colors hover:text-accent");

export function SiteHeader() {
  const t = useTranslations("Header");

  return (
    <header className="border-b border-sand">
      <Container className="grid h-19 grid-cols-[1fr_auto_1fr] items-center lg:h-28">
        <div className="flex items-center">
          {/* Placeholder for the mobile menu button (step 1.11) */}
          <div className="size-11 lg:hidden" />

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
          <span className="font-script text-[38px] leading-none font-normal lg:text-[54px]">
            Withlove
          </span>
          <span
            className={eyebrowStyles("muted", "mt-1 pl-[0.42em] text-[11px] tracking-[0.42em]")}
          >
            {t("byline")}
          </span>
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
