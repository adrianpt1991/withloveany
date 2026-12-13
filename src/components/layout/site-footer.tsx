import { getLocale, getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { activeSocialPlatforms, siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { getNavItems } from "./nav-items";

// The global focus ring uses the seasonal accent, which is hard to see on cocoa.
// min-h-11 and min-w-11 give each link a 44 px touch area, even short words
// like "Terms", without changing how it looks.
const linkStyles =
  "inline-flex min-h-11 min-w-11 items-center font-display text-base transition-colors hover:text-ivory focus-visible:outline-brass-light";

// With Cache Components, reading the current time while prerendering is an
// error. Caching the read keeps the footer in the static HTML: the year is
// computed again when the entry is revalidated (every 30 days with "max") or
// on the next deploy.
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

function FooterNav({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav aria-label={label}>
      <Eyebrow tone="inherit">{label}</Eyebrow>
      {/* No space between items: each link is already 44 px tall. */}
      <ul className="mt-3">{children}</ul>
    </nav>
  );
}

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const tHeader = await getTranslations("Header");
  const year = await getCurrentYear();
  const navItems = await getNavItems(await getLocale());

  return (
    <footer className="bg-cocoa text-sand">
      <Container className="py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 text-center md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8 md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <p className="font-script text-5xl leading-none text-ivory">Withlove</p>
            <Eyebrow
              tone="inherit"
              className="mt-2 pl-[0.42em] text-[11px] tracking-[0.42em] md:pl-0"
            >
              {t("byline")}
            </Eyebrow>
            <Eyebrow
              tone="inherit"
              className="mt-5 max-w-64 text-[11px] leading-loose tracking-[0.3em]"
            >
              {t("tagline")}
            </Eyebrow>
          </div>

          <FooterNav label={t("explore")}>
            {navItems.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className={linkStyles}>
                  {tHeader(item.label)}
                </Link>
              </li>
            ))}
          </FooterNav>

          <FooterNav label={t("follow")}>
            {activeSocialPlatforms.map((platform) => (
              <li key={platform}>
                <a
                  href={siteConfig.social[platform]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkStyles}
                >
                  {t(platform)}
                </a>
              </li>
            ))}
          </FooterNav>

          <FooterNav label={t("info")}>
            <li>
              <Link href={{ pathname: "/", hash: "newsletter" }} className={linkStyles}>
                {tHeader("newsletter")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkStyles}>
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className={linkStyles}>
                {t("terms")}
              </Link>
            </li>
          </FooterNav>
        </div>

        {/* Reversed on mobile so the signature sits above the copyright, as in the mockup. */}
        <div className="mt-14 flex flex-col-reverse items-center gap-4 border-t border-brass/30 pt-8 md:flex-row md:justify-between">
          <p className="text-sm">{t("copyright", { year, siteName: siteConfig.name })}</p>
          {/* The signature is the brand's English sign-off in every locale. */}
          <p lang="en" className="font-script text-4xl leading-none text-brass-light">
            {t("signature")}
          </p>
        </div>
      </Container>
    </footer>
  );
}
