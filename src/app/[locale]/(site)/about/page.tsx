import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Signature } from "@/components/content/signature";
import { SocialLinks } from "@/components/content/social-links";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import { localizedAlternates, localizedPaths } from "@/lib/localized-paths";

const PATHS = localizedPaths({ pathname: "/about" });

// From md the portrait takes 9 of 20 parts of the container, after the gap
// between the columns (96 px from lg, 64 px at md). The container is 1120 px
// wide at most, with 40 px of padding on each side from md and 20 px below.
const PORTRAIT_SIZES = [
  "(min-width: 1200px) 461px",
  "(min-width: 1024px) calc((100vw - 176px) * 0.45)",
  "(min-width: 768px) calc((100vw - 144px) * 0.45)",
  "calc(100vw - 40px)",
].join(", ");

// The same underline as the links in an article's text.
const linkStyles =
  "underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("About");

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: localizedAlternates(locale, PATHS),
  };
}

export default async function AboutPage() {
  const t = await getTranslations("About");

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <CurrentPagePaths paths={PATHS} />
      <Container className="grid gap-10 md:grid-cols-[9fr_11fr] md:items-start md:gap-16 lg:gap-24">
        {/* The photo is 2:3; the 4:5 frame trims a little from the top and
            bottom. It is the largest element above the fold, so it loads first. */}
        <div className="relative aspect-[4/5] bg-linen">
          <Image
            src="/images/about/any.jpeg"
            alt={t("portraitAlt")}
            fill
            sizes={PORTRAIT_SIZES}
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>

        <div className="max-w-160">
          <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
          <h1 className="mt-4 text-[2.625rem] md:text-6xl">
            {t.rich("title", { script: highlight })}
          </h1>

          {/* The lead, then the body at the same size as an article's text. */}
          <p className="mt-8 text-xl leading-[1.6] md:text-[1.375rem]">{t("p1")}</p>

          <div className="mt-6 space-y-6 text-[1.0625rem] leading-[1.75] md:text-[1.1875rem]">
            <p>{t("p2")}</p>
            <p>{t("p3")}</p>
            <p>
              {t.rich("cta", {
                link: (chunks: ReactNode) => (
                  <Link href={{ pathname: "/", hash: "newsletter" }} className={linkStyles}>
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>

          <Signature className="mt-10" />

          <Eyebrow className="mt-10">{t("follow")}</Eyebrow>
          <SocialLinks className="mt-1" />
        </div>
      </Container>
    </main>
  );
}
