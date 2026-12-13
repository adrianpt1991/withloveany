import type { LocalizedPost } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { PostCard } from "./post-card";

// One column on mobile, two from md and three from lg, with 40 px between
// columns. The container is 1120 px wide at most, with 40 px of padding on
// each side from md and 20 px below it.
const CARD_SIZES = [
  "(min-width: 1200px) 347px",
  "(min-width: 1024px) calc((100vw - 160px) / 3)",
  "(min-width: 768px) calc((100vw - 120px) / 2)",
  "calc(100vw - 40px)",
].join(", ");

type PostGridProps = {
  posts: LocalizedPost[];
  className?: string;
};

// The post listings: the journal and the season, room and category pages.
// The grid sits right below the page's h1, so the card titles are h2.
export function PostGrid({ posts, className }: PostGridProps) {
  return (
    <ul
      className={cn(
        "grid gap-y-12 md:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:grid-cols-3",
        className,
      )}
    >
      {posts.map((post) => (
        <li key={post.id}>
          <PostCard post={post} sizes={CARD_SIZES} headingLevel={2} />
        </li>
      ))}
    </ul>
  );
}
