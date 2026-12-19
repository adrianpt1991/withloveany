import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PostGrid } from "@/components/content/post-grid";
import { FilterBar } from "@/components/journal/filter-bar";
import { JournalEmptyState } from "@/components/journal/journal-empty-state";
import { JournalHeader } from "@/components/journal/journal-header";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { parseJournalFilters } from "@/lib/journal-filters";
import { localizedAlternates, localizedPaths } from "@/lib/localized-paths";
import { getPosts } from "@/lib/posts";
import { getCategories, getRooms, getSeasons } from "@/lib/taxonomy";

// The filters live in searchParams, which only exist once a request arrives,
// so the posts cannot be part of the static prerender. loading.tsx, next to
// this file, wraps the page in <Suspense>: its skeleton is the prerendered
// shell, shown at once on a page load or a navigation from another page, and
// the filtered posts stream in when they are ready. Streamed HTML needs
// JavaScript to be revealed, so without it the journal shows the skeleton.

const PATHS = localizedPaths({ pathname: "/journal" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Journal");

  return {
    title: t("metaTitle"),
    description: t("intro"),
    // The canonical URL has no query string, so any filtered view of the
    // journal points search engines to the full listing.
    alternates: localizedAlternates(locale, PATHS),
  };
}

export default async function JournalPage({ searchParams }: PageProps<"/[locale]/journal">) {
  const locale = await getLocale();
  const t = await getTranslations("Journal");
  const [seasons, rooms, categories] = await Promise.all([
    getSeasons(locale),
    getRooms(locale),
    getCategories(locale),
  ]);

  const filters = parseJournalFilters(await searchParams, {
    roomKeys: rooms.map((room) => room.key),
    categoryKeys: categories.map((category) => category.key),
  });
  const hasFilters = Object.values(filters).some((value) => value !== undefined);

  const posts = await getPosts({
    locale,
    season: filters.season,
    roomKey: filters.room,
    categoryKey: filters.category,
  });

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <CurrentPagePaths paths={PATHS} />
      <Container>
        <JournalHeader />

        <FilterBar
          filters={filters}
          seasons={seasons}
          rooms={rooms}
          categories={categories}
          className="mt-10 md:mt-14"
        />

        {/* A screen reader announces the new count when a filter changes,
            since the page updates in place without moving focus. */}
        <p role="status" className="sr-only">
          {t("resultCount", { count: posts.length })}
        </p>

        {posts.length > 0 ? (
          <PostGrid posts={posts} className="mt-10 md:mt-14" />
        ) : (
          <JournalEmptyState hasFilters={hasFilters} className="py-16 md:py-24" />
        )}
      </Container>
    </main>
  );
}
