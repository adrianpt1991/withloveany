import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { PostGrid } from "@/components/content/post-grid";
import { FilterBar } from "@/components/journal/filter-bar";
import { JournalEmptyState } from "@/components/journal/journal-empty-state";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { parseJournalFilters } from "@/lib/journal-filters";
import { getPosts } from "@/lib/posts";
import { getCategories, getRooms } from "@/lib/taxonomy";

// The filters live in searchParams, which only exist once a request arrives,
// so they cannot be part of the static prerender. Reading them inside
// <Suspense> would stream the results, and streamed HTML needs JavaScript to
// be revealed. This page reads them at the top instead, and `instant = false`
// allows it to render on every request and block until it is complete: the
// HTML always carries the filtered posts, with or without JavaScript.
export const instant = false;

// /journal in English and /es/journal in Spanish.
function journalPath(locale: Locale) {
  return getPathname({ locale, href: "/journal" });
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Journal");

  return {
    title: t("metaTitle"),
    description: t("intro"),
    // The canonical URL has no query string, so any filtered view of the
    // journal points search engines to the full listing.
    alternates: {
      canonical: journalPath(locale),
      languages: {
        ...Object.fromEntries(
          routing.locales.map((otherLocale) => [otherLocale, journalPath(otherLocale)]),
        ),
        "x-default": journalPath(routing.defaultLocale),
      },
    },
  };
}

export default async function JournalPage({ searchParams }: PageProps<"/[locale]/journal">) {
  const locale = await getLocale();
  const t = await getTranslations("Journal");
  const [rooms, categories] = await Promise.all([getRooms(locale), getCategories(locale)]);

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
      <Container>
        <header className="mx-auto max-w-160 text-center">
          <h1 className="text-[2.625rem] md:text-6xl">{t.rich("title", { highlight })}</h1>
          <p className="mt-5 text-lg md:text-xl">{t("intro")}</p>
        </header>

        <FilterBar
          filters={filters}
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
