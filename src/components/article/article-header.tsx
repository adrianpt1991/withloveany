import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { LocalizedPost } from "@/lib/content/types";

// Container width at its widest (1200 px minus 2 × 40 px padding); on mobile
// the cover bleeds to the screen edges, so it is as wide as the viewport.
const COVER_SIZES = "(min-width: 1200px) 1120px, (min-width: 768px) calc(100vw - 80px), 100vw";

export async function ArticleHeader({ post }: { post: LocalizedPost }) {
  const t = await getTranslations("Article");
  const tSeasons = await getTranslations("Seasons");
  const format = await getFormatter();

  // "Autumn · Living room", or only the room for all-year posts.
  // The first room is the main one.
  const label = [post.season ? tSeasons(post.season) : null, post.rooms[0]?.name]
    .filter(Boolean)
    .join(" · ");

  const date = format.dateTime(new Date(post.publishedAt), {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <header className="pt-10 md:pt-16">
      <Container>
        <div className="mx-auto max-w-[45rem] text-center">
          <Eyebrow tone="accent">{label}</Eyebrow>

          <h1 className="mt-5 text-[2.375rem] leading-[1.15] md:text-6xl">{post.title}</h1>

          <p className="mt-5 text-lg text-stone italic md:text-xl">{post.excerpt}</p>

          <Eyebrow className="mt-6">
            {t("byline")} · <time dateTime={post.publishedAt}>{date}</time> ·{" "}
            {t("readingTime", { minutes: post.readingTime })}
          </Eyebrow>
        </div>

        <div className="relative -mx-5 mt-10 aspect-[4/5] bg-linen md:mx-0 md:mt-14 md:aspect-video">
          <Image
            src={post.coverImage.src}
            alt={post.coverImage.alt}
            fill
            sizes={COVER_SIZES}
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>
      </Container>
    </header>
  );
}
