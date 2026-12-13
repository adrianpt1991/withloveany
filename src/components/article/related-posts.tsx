import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { PostCard } from "@/components/content/post-card";
import { Container } from "@/components/ui/container";
import type { LocalizedPost } from "@/lib/content/types";
import { getRelatedPosts } from "@/lib/posts";

const TITLE_ID = "related-posts-title";

// The highlighted word of the title, in the script font. Its size is relative
// to the heading, so it keeps the proportion on every screen. The small left
// margin keeps letters with a long left swash, like the "j" of "journal",
// clear of the word before.
function highlight(chunks: ReactNode) {
  return (
    <span className="ml-[0.1em] font-script text-[1.4em] leading-none font-normal text-accent">
      {chunks}
    </span>
  );
}

export async function RelatedPosts({ post, locale }: { post: LocalizedPost; locale: Locale }) {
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
            ? t.rich("relatedTitle", { season: post.season, highlight })
            : t.rich("relatedTitleAllYear", { highlight })}
        </h2>

        <div className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-10">
          {relatedPosts.map((relatedPost) => (
            <PostCard
              key={relatedPost.id}
              post={relatedPost}
              compact
              showExcerpt={false}
              showMeta={false}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
