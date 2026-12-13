import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { PostCard, PostCardSkeleton } from "./post-card";

// Shared by the grid and its skeleton, so both lay out the cards the same way.
const gridStyles = "grid gap-y-12 md:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:grid-cols-3";

// One column on mobile, two from md and three from lg, with 40 px between
// columns. The container is 1120 px wide at most, with 40 px of padding on
// each side from md and 20 px below it.
const WIDE_SIZES = [
  "(min-width: 1200px) 347px",
  "(min-width: 1024px) calc((100vw - 160px) / 3)",
  "(min-width: 768px) calc((100vw - 120px) / 2)",
];
const CARD_SIZES = [...WIDE_SIZES, "calc(100vw - 40px)"].join(", ");
// A compact card is a 120 px thumbnail on mobile.
const COMPACT_CARD_SIZES = [...WIDE_SIZES, "120px"].join(", ");

type PostGridProps = {
  posts: LocalizedPost[];
  // 2 when the grid sits right below the page's h1, 3 below a section's h2.
  headingLevel?: 2 | 3;
  // On mobile, only the first card is full size and the rest are compact,
  // as in the home mockup. From md every card looks the same.
  compactAfterFirst?: boolean;
  className?: string;
};

// The post listings: the journal, the season, room and category pages, and
// the latest posts on the home page.
export function PostGrid({
  posts,
  headingLevel = 2,
  compactAfterFirst = false,
  className,
}: PostGridProps) {
  return (
    <ul className={cn(gridStyles, className)}>
      {posts.map((post, index) => {
        const compact = compactAfterFirst && index > 0;

        return (
          <li key={post.id}>
            <PostCard
              post={post}
              compact={compact}
              sizes={compact ? COMPACT_CARD_SIZES : CARD_SIZES}
              headingLevel={headingLevel}
            />
          </li>
        );
      })}
    </ul>
  );
}

// The grid while its posts load: `count` empty cards.
export function PostGridSkeleton({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn(gridStyles, className)}>
      {Array.from({ length: count }, (_, index) => (
        <PostCardSkeleton key={index} />
      ))}
    </div>
  );
}
