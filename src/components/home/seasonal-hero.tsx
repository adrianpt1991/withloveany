import { getTranslations } from "next-intl/server";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FocalImage } from "@/components/ui/focal-image";
import { highlight } from "@/components/ui/highlight";
import type { Season } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const TITLE_ID = "seasonal-hero-title";

// From md the cover fills the wider of two columns (11 of 20 parts of the
// container, minus the gap): about 560 px at most. Below md it spans the
// container, which has 20 px of padding on each side.
const COVER_SIZES = "(min-width: 1200px) 560px, (min-width: 768px) 50vw, calc(100vw - 40px)";

type SeasonalHeroProps = {
  // The active season and its year (the site settings).
  season: Season;
  year: number;
  // The newest post of the active season, or null when this locale has none.
  post: LocalizedPost | null;
};

// The opening of the home page. Its texts change with the active season; the
// cover and the button come from the season's newest post.
export async function SeasonalHero({ season, year, post }: SeasonalHeroProps) {
  const t = await getTranslations("Home.hero");

  return (
    <section aria-labelledby={TITLE_ID} className="pt-6 pb-16 md:pt-14 md:pb-24">
      <Container
        className={cn(
          "grid gap-8",
          post && "md:grid-cols-[9fr_11fr] md:items-center md:gap-16 lg:gap-24",
        )}
      >
        <div>
          <Eyebrow tone="accent">{t(`${season}.eyebrow`, { year })}</Eyebrow>

          <h1 id={TITLE_ID} className="mt-4 text-[2.625rem] md:text-6xl">
            {t.rich(`${season}.title`, { highlight })}
          </h1>

          <p className="mt-6 max-w-md text-lg">{t(`${season}.intro`)}</p>

          {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
          {post && (
            <Link
              href={`/journal/${post.slug}`}
              className={buttonStyles("outline", "mt-8 w-full md:w-auto")}
            >
              {t(`${season}.cta`)}
            </Link>
          )}
        </div>

        {/* First on mobile, second (to the right) from md. The cover is the
            largest element above the fold, so it loads first. */}
        {post && (
          <div className="relative -order-1 aspect-[4/5] bg-linen md:order-none md:aspect-[5/4]">
            <FocalImage
              src={post.coverImage.src}
              alt={post.coverImage.alt}
              focalX={post.coverImage.focalX}
              focalY={post.coverImage.focalY}
              sizes={COVER_SIZES}
              loading="eager"
              fetchPriority="high"
            />
          </div>
        )}
      </Container>
    </section>
  );
}
