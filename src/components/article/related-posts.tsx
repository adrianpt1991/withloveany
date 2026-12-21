import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { PostCard } from "@/components/content/post-card";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import type { LocalizedPost } from "@/lib/content/types";
import { getRelatedPosts } from "@/lib/posts";

const TITLE_ID = "related-posts-title";

// Compact cards: a 120 px thumbnail below md, then three columns with 40 px
// gaps, a third of the container (1120 px at most) minus the gaps.
const CARD_SIZES = "(min-width: 1200px) 347px, (min-width: 768px) calc((100vw - 160px) / 3), 120px";

export async function RelatedPosts({
  post,
  locale,
}: {
  post: Pick<LocalizedPost, "id" | "season" | "rooms">;
  locale: Locale;
}) {
  const t = await getTranslations("Article");
  const relatedPosts = await getRelatedPosts(post, locale, 3);

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={TITLE_ID} className="bg-linen py-16 md:py-20">
      <Container>
        <h2 id={TITLE_ID} className="text-center text-[2rem] md:text-4xl">
          {post.season
            ? t.rich("relatedTitle", { season: post.season.key, highlight })
            : t.rich("relatedTitleAllYear", { highlight })}
        </h2>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-10">
          {relatedPosts.map((relatedPost) => (
            <PostCard
              key={relatedPost.id}
              post={relatedPost}
              compact
              sizes={CARD_SIZES}
              showExcerpt={false}
              showMeta={false}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
