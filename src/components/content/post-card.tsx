import { Eyebrow } from "@/components/ui/eyebrow";
import { FocalImage } from "@/components/ui/focal-image";
import { Link } from "@/i18n/navigation";
import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { PostLabel } from "./post-label";
import { PostMeta } from "./post-meta";

// The title link is the card's only link. Its ::after covers the whole card,
// so a click anywhere opens the post while the link's accessible name stays
// the title. The focus ring is drawn on the ::after as well, so keyboard
// users see it around the whole card instead of around the title.
const linkStyles = cn(
  "transition-colors after:absolute after:inset-0 group-hover:text-accent",
  "focus-visible:text-accent focus-visible:outline-none",
  "focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent",
);

type PostCardProps = {
  post: LocalizedPost;
  // How wide the image is at each viewport width, for next/image. Only the
  // parent knows, because it lays out the cards.
  sizes: string;
  // Horizontal on mobile (small image beside the text), as in the home and
  // article mockups. Vertical from md, like a regular card.
  compact?: boolean;
  showExcerpt?: boolean;
  // The date and reading time.
  showMeta?: boolean;
  // 2 when the cards sit right below the page's h1, so no level is skipped.
  headingLevel?: 2 | 3;
};

export function PostCard({
  post,
  sizes,
  compact = false,
  showExcerpt = true,
  showMeta = true,
  headingLevel = 3,
}: PostCardProps) {
  // JSX treats a capitalized variable as a component, so <Heading> renders
  // the tag it holds: <h2> or <h3>.
  const Heading = headingLevel === 2 ? "h2" : "h3";

  // A compact card on mobile only has room for "Nov 28 · 6 min". Elements
  // hidden with display: none are hidden from screen readers too, so only
  // one of the two versions is ever read.
  const meta = compact ? (
    <>
      <Eyebrow className="mt-2 md:hidden">
        <PostMeta post={post} short />
      </Eyebrow>
      <Eyebrow className="mt-3 hidden md:block">
        <PostMeta post={post} />
      </Eyebrow>
    </>
  ) : (
    <Eyebrow className="mt-3">
      <PostMeta post={post} />
    </Eyebrow>
  );

  return (
    <article
      className={cn(
        "group relative",
        compact && "grid grid-cols-[7.5rem_1fr] items-center gap-5 md:block",
      )}
    >
      {/* The title already names the post, so the image is decorative here. */}
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <FocalImage
          src={post.coverImage.src}
          alt=""
          focalX={post.coverImage.focalX}
          focalY={post.coverImage.focalY}
          sizes={sizes}
          className="transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      </div>

      <div className={cn("mt-5", compact && "mt-0 md:mt-5")}>
        <PostLabel post={post} />

        <Heading className={cn("mt-2 text-2xl", compact && "text-xl md:text-2xl")}>
          <Link href={`/journal/${post.slug}`} className={linkStyles}>
            {post.title}
          </Link>
        </Heading>

        {/* The mobile mockups leave the excerpt out to keep lists short. */}
        {showExcerpt && (
          <p className="mt-3 hidden text-[0.9375rem] leading-relaxed md:block">{post.excerpt}</p>
        )}

        {showMeta && meta}
      </div>
    </article>
  );
}

// A regular card while it loads: the image, the label, two title lines, the
// excerpt (from md, like the card) and the meta. It has no text, so it is
// hidden from screen readers.
export function PostCardSkeleton() {
  return (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      <div className="aspect-[4/5] bg-linen" />

      <div className="mt-5">
        <div className="flex h-5 items-center">
          <div className="h-3 w-36 bg-linen" />
        </div>

        <div className="mt-2 space-y-2">
          <div className="h-6 w-11/12 bg-linen" />
          <div className="h-6 w-2/3 bg-linen" />
        </div>

        <div className="mt-3 hidden space-y-2 md:block">
          <div className="h-4 w-full bg-linen" />
          <div className="h-4 w-4/5 bg-linen" />
        </div>

        <div className="mt-3 flex h-5 items-center">
          <div className="h-3 w-40 bg-linen" />
        </div>
      </div>
    </div>
  );
}
