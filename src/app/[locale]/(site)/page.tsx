import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ExploreRooms } from "@/components/home/explore-rooms";
import { LatestPosts } from "@/components/home/latest-posts";
import { NewsletterSignup } from "@/components/home/newsletter-signup";
import { SeasonalHero } from "@/components/home/seasonal-hero";
import { VideoBlock } from "@/components/home/video-block";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { localizedAlternates, localizedPaths } from "@/lib/localized-paths";
import { getPosts } from "@/lib/posts";
import { getSiteSettings } from "@/lib/site-settings";
import { getRooms } from "@/lib/taxonomy";

const PATHS = localizedPaths({ pathname: "/" });

// No title: the home page keeps the layout's default, the site name.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return {
    alternates: localizedAlternates(locale, PATHS),
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const { activeSeason, activeSeasonYear } = await getSiteSettings();
  // The season is part of getPosts' cache key: a new active season is a new
  // entry, read fresh, so changing it needs no other tag.
  const [seasonPosts, latestPosts, rooms] = await Promise.all([
    getPosts({ locale, season: activeSeason, limit: 1 }),
    getPosts({ locale, limit: 3 }),
    getRooms(locale),
  ]);

  return (
    <main>
      <CurrentPagePaths paths={PATHS} />
      <SeasonalHero
        season={activeSeason}
        year={activeSeasonYear}
        post={seasonPosts.at(0) ?? null}
      />
      <LatestPosts posts={latestPosts} />
      <ExploreRooms rooms={rooms} />
      <VideoBlock />
      <NewsletterSignup />
    </main>
  );
}
