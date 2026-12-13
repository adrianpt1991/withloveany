import { getTranslations } from "next-intl/server";
import { PostGrid } from "@/components/content/post-grid";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import type { LocalizedPost } from "@/lib/content/types";

const TITLE_ID = "latest-posts-title";

// min-h-11 gives the link a 44 px touch target. The negative margin moves
// its text down to the title's last line, where the mockup places it.
const viewAllStyles = eyebrowStyles(
  "inherit",
  "-mb-3 inline-flex min-h-11 shrink-0 items-center text-espresso transition-colors hover:text-accent",
);

export async function LatestPosts({ posts }: { posts: LocalizedPost[] }) {
  // A locale without posts (Spanish, for now) leaves the section out instead
  // of showing an empty one.
  if (posts.length === 0) {
    return null;
  }

  const t = await getTranslations("Home");

  return (
    <section aria-labelledby={TITLE_ID} className="pb-20 md:pb-28">
      <Container>
        <div className="flex items-end justify-between gap-6 border-b border-sand pb-6">
          <h2 id={TITLE_ID} className="text-[2rem] md:text-[2.625rem]">
            {t.rich("latestTitle", { highlight })}
          </h2>

          <Link href="/journal" className={viewAllStyles}>
            {t("viewAll")}
          </Link>
        </div>

        <PostGrid posts={posts} headingLevel={3} compactAfterFirst className="mt-10" />
      </Container>
    </section>
  );
}
