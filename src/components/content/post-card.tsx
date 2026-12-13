import Image from "next/image";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { PostLabel } from "./post-label";
import { PostMeta } from "./post-meta";

// From md the cards sit in a three-column grid with 40 px gaps: a third of the
// container (1120 px at most) minus the gaps. Below md a regular card is as
// wide as the container, and a compact one shows a 120 px thumbnail.
const SIZES_FROM_MD = "(min-width: 1200px) 347px, (min-width: 768px) calc((100vw - 160px) / 3)";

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
  // Horizontal on mobile (small image beside the text), as in the home and
  // article mockups. Vertical from md, like a regular card.
  compact?: boolean;
  showExcerpt?: boolean;
  // The date and reading time.
  showMeta?: boolean;
};

export function PostCard({
  post,
  compact = false,
  showExcerpt = true,
  showMeta = true,
}: PostCardProps) {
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
        <Image
          src={post.coverImage.src}
          alt=""
          fill
          sizes={`${SIZES_FROM_MD}, ${compact ? "120px" : "calc(100vw - 40px)"}`}
          className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      </div>

      <div className={cn("mt-5", compact && "mt-0 md:mt-5")}>
        <PostLabel post={post} />

        <h3 className={cn("mt-2 text-2xl", compact && "text-xl md:text-2xl")}>
          <Link href={`/journal/${post.slug}`} className={linkStyles}>
            {post.title}
          </Link>
        </h3>

        {/* The mobile mockups leave the excerpt out to keep lists short. */}
        {showExcerpt && (
          <p className="mt-3 hidden text-[0.9375rem] leading-relaxed md:block">{post.excerpt}</p>
        )}

        {showMeta && meta}
      </div>
    </article>
  );
}
