import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { PostLabel } from "./post-label";

// From md the cards sit in a three-column grid with 40 px gaps: a third of the
// container (1120 px at most) minus the gaps. Below md a regular card is as
// wide as the container, and a compact one shows a 104 px thumbnail.
const SIZES_FROM_MD = "(min-width: 1200px) 347px, (min-width: 768px) calc((100vw - 160px) / 3)";

type PostCardProps = {
  post: LocalizedPost;
  // Horizontal on mobile (small image beside the text), as in the related
  // posts of the article mockup. Vertical from md, like a regular card.
  compact?: boolean;
};

export function PostCard({ post, compact = false }: PostCardProps) {
  return (
    <div
      className={cn(
        "relative",
        compact && "grid grid-cols-[6.5rem_1fr] items-center gap-4 md:block",
      )}
    >
      {/* The title already names the post, so the image is decorative here. */}
      <div className="relative aspect-[4/5] bg-sand">
        <Image
          src={post.coverImage.src}
          alt=""
          fill
          sizes={`${SIZES_FROM_MD}, ${compact ? "104px" : "calc(100vw - 40px)"}`}
          className="object-cover"
        />
      </div>

      <div className={cn("mt-5", compact && "mt-0 md:mt-5")}>
        <PostLabel post={post} />

        <h3 className={cn("mt-2 text-2xl", compact && "text-xl md:text-2xl")}>
          {/* The ::after covers the whole card, so a click anywhere opens the post. */}
          <Link
            href={`/journal/${post.slug}`}
            className="transition-colors after:absolute after:inset-0 hover:text-accent"
          >
            {post.title}
          </Link>
        </h3>
      </div>
    </div>
  );
}
