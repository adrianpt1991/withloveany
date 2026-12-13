import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { ExploreRooms } from "@/components/home/explore-rooms";
import { LatestPosts } from "@/components/home/latest-posts";
import { NewsletterSignup } from "@/components/home/newsletter-signup";
import { SeasonalHero } from "@/components/home/seasonal-hero";
import { VideoBlock } from "@/components/home/video-block";
import { siteConfig } from "@/config/site";
import { localizedAlternates } from "@/i18n/alternates";
import { getPosts } from "@/lib/posts";
import { getRooms } from "@/lib/taxonomy";

// No title: the home page keeps the layout's default, the site name.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return {
    alternates: localizedAlternates(locale, () => "/"),
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const [seasonPosts, latestPosts, rooms] = await Promise.all([
    getPosts({ locale, season: siteConfig.activeSeason, limit: 1 }),
    getPosts({ locale, limit: 3 }),
    getRooms(locale),
  ]);

  return (
    <main>
      <SeasonalHero post={seasonPosts.at(0) ?? null} />
      <LatestPosts posts={latestPosts} />
      <ExploreRooms rooms={rooms} />
      <VideoBlock />
      <NewsletterSignup />
    </main>
  );
}
