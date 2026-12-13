import { useTranslations } from "next-intl";
import { JournalEmptyState } from "@/components/journal/journal-empty-state";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { LocalizedPost } from "@/lib/content/types";
import { PostGrid } from "./post-grid";

type TermListingProps = {
  // What the page lists, e.g. "Season".
  eyebrow: string;
  // The term's name, e.g. "Autumn". It is the page's h1.
  name: string;
  posts: LocalizedPost[];
};

// The body of the season, room and category pages: the term's name in the
// script font, the number of posts and the posts themselves.
export function TermListing({ eyebrow, name, posts }: TermListingProps) {
  const t = useTranslations("Journal");

  return (
    <Container className="pt-12 pb-20 md:pt-20 md:pb-28">
      <header className="flex flex-col items-center text-center">
        <Eyebrow tone="accent">{eyebrow}</Eyebrow>
        <h1 className="mt-3 font-script text-[3.25rem] leading-tight font-normal text-accent md:text-8xl">
          {name}
        </h1>
        <Eyebrow className="mt-4">{t("resultCount", { count: posts.length })}</Eyebrow>
      </header>

      {posts.length > 0 ? (
        <PostGrid posts={posts} className="mt-12 md:mt-16" />
      ) : (
        <JournalEmptyState hasFilters={false} className="py-16 md:py-24" />
      )}
    </Container>
  );
}
