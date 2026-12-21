import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { FocalImage } from "@/components/ui/focal-image";
import { PostLabel } from "@/components/content/post-label";
import { PostMeta } from "@/components/content/post-meta";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { ArticlePageData } from "@/lib/content/types";
import type { LocalizedPaths } from "@/lib/localized-paths";
import { TranslationLink } from "./translation-link";

// Container width at its widest (1200 px minus 2 × 40 px padding); on mobile
// the cover bleeds to the screen edges, so it is as wide as the viewport.
const COVER_SIZES = "(min-width: 1200px) 1120px, (min-width: 768px) calc(100vw - 80px), 100vw";

// Shared by the header and its skeleton, so both reserve the same space.
const coverFrameStyles =
  "relative -mx-5 mt-10 aspect-[4/5] bg-linen md:mx-0 md:mt-14 md:aspect-video";

// `paths` are the article's paths in each locale, for the link to its translation.
//
// A draft in the studio's preview may have no cover yet: its frame stays
// empty, with the same size, so the page looks as it will.
export async function ArticleHeader({
  post,
  paths,
}: {
  post: ArticlePageData;
  paths: LocalizedPaths;
}) {
  const t = await getTranslations("Article");

  return (
    <header className="pt-10 md:pt-16">
      <Container>
        <div className="mx-auto max-w-180 text-center">
          <PostLabel post={post} />

          <h1 className="mt-5 text-[2.375rem] leading-[1.15] md:text-6xl">{post.title}</h1>

          <p className="mt-5 text-lg text-stone italic md:text-xl">{post.excerpt}</p>

          <Eyebrow className="mt-6">
            {t("byline")} · <PostMeta post={post} />
          </Eyebrow>

          <TranslationLink paths={paths} className="mt-2" />
        </div>

        <div className={coverFrameStyles}>
          {/* 4:5 on mobile and 16:9 from md: one focal point serves both. */}
          {post.coverImage && (
            <FocalImage
              src={post.coverImage.src}
              alt={post.coverImage.alt}
              focalX={post.coverImage.focalX}
              focalY={post.coverImage.focalY}
              sizes={COVER_SIZES}
              loading="eager"
              fetchPriority="high"
            />
          )}
        </div>
      </Container>
    </header>
  );
}

// Shown while an article streams in. It mirrors the header's layout (eyebrow,
// two title lines, excerpt, byline and cover), so nothing jumps when the
// content arrives. It has no text, so it is hidden from screen readers.
export function ArticleHeaderSkeleton() {
  return (
    <div aria-hidden="true" className="pt-10 motion-safe:animate-pulse md:pt-16">
      <Container>
        <div className="mx-auto flex max-w-180 flex-col items-center">
          <div className="h-4 w-40 bg-linen" />

          <div className="mt-5 flex h-22 w-full flex-col items-center justify-center gap-3 md:h-34.5 md:gap-5">
            <div className="h-8 w-4/5 bg-linen md:h-12" />
            <div className="h-8 w-3/5 bg-linen md:h-12" />
          </div>

          <div className="mt-5 flex h-7 w-full items-center justify-center">
            <div className="h-4 w-2/3 bg-linen" />
          </div>

          <div className="mt-6 h-4 w-56 bg-linen" />
        </div>

        <div className={coverFrameStyles} />
      </Container>
    </div>
  );
}
