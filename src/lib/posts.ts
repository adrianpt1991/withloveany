import "server-only";
import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import { posts } from "@/content/sample/posts";
import { categories, rooms, seasons, tags } from "@/content/sample/taxonomy";
import { routing } from "@/i18n/routing";
import { readingTime } from "@/lib/content/reading-time";
import type { LocalizedPost, LocalizedTerm, Post, TaxonomyTerm } from "@/lib/content/types";
import { localizeTerm } from "@/lib/taxonomy";

// Phase 1 reads the sample data. In phase 2 these functions query Postgres
// and keep the same signatures.

type GetPostsOptions = {
  locale: Locale;
  season?: Season;
  roomKey?: string;
  categoryKey?: string;
  limit?: number;
};

// Published posts translated into `locale`, newest first.
export async function getPosts({
  locale,
  season,
  roomKey,
  categoryKey,
  limit,
}: GetPostsOptions): Promise<LocalizedPost[]> {
  const result = posts
    .filter(isPublished)
    .filter((post) => season === undefined || post.season === season)
    .filter((post) => roomKey === undefined || post.roomKeys.includes(roomKey))
    .filter((post) => categoryKey === undefined || post.categoryKey === categoryKey)
    .sort(newestFirst)
    .map((post) => localizePost(post, locale))
    .filter((post) => post !== null);

  // slice(0, undefined) keeps every item.
  return result.slice(0, limit);
}

// How many published posts in `locale` each room has, keyed by room key.
// Rooms without posts are left out. In phase 2 this is one GROUP BY query.
export async function getPostCountsByRoom(locale: Locale): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const post of await getPosts({ locale })) {
    for (const room of post.rooms) {
      counts[room.key] = (counts[room.key] ?? 0) + 1;
    }
  }
  return counts;
}

export async function getPostBySlug(locale: Locale, slug: string): Promise<LocalizedPost | null> {
  const post = posts.find((item) => isPublished(item) && item.translations[locale]?.slug === slug);
  return post ? localizePost(post, locale) : null;
}

// Same season first (all-year posts share a season too), then a shared room.
// Posts with neither are left out.
export async function getRelatedPosts(
  post: LocalizedPost,
  locale: Locale,
  limit: number,
): Promise<LocalizedPost[]> {
  const candidates = await getPosts({ locale });

  return (
    candidates
      .filter((candidate) => candidate.id !== post.id)
      .map((candidate) => ({ candidate, score: relatedScore(post, candidate) }))
      .filter(({ score }) => score > 0)
      // sort is stable, so equal scores stay newest first.
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ candidate }) => candidate)
  );
}

// The slug of each translation of a published post, e.g. { en: "dried-hydrangeas" }.
// Locales without a translation are left out.
export async function getPostSlugs(postId: string): Promise<Partial<Record<Locale, string>>> {
  const post = posts.find((item) => item.id === postId && isPublished(item));
  if (!post) {
    return {};
  }

  return Object.fromEntries(
    routing.locales.flatMap((locale) => {
      const translation = post.translations[locale];
      return translation ? [[locale, translation.slug]] : [];
    }),
  );
}

// Every { locale, slug } pair that has a published page, for generateStaticParams.
export async function getAllPostParams(): Promise<{ locale: Locale; slug: string }[]> {
  return routing.locales.flatMap((locale) =>
    posts.filter(isPublished).flatMap((post) => {
      const translation = post.translations[locale];
      return translation ? [{ locale, slug: translation.slug }] : [];
    }),
  );
}

function isPublished(post: Post): boolean {
  return post.status === "published";
}

function newestFirst(a: Post, b: Post): number {
  return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
}

function relatedScore(post: LocalizedPost, candidate: LocalizedPost): number {
  // Two all-year posts (season null) compare undefined === undefined: same season.
  const sameSeason = candidate.season?.key === post.season?.key;
  const sharesRoom = candidate.rooms.some((room) =>
    post.rooms.some((postRoom) => postRoom.key === room.key),
  );
  return (sameSeason ? 2 : 0) + (sharesRoom ? 1 : 0);
}

// Flattens a post for one locale, or returns null when it has no translation.
function localizePost(post: Post, locale: Locale): LocalizedPost | null {
  const translation = post.translations[locale];
  if (!translation) {
    return null;
  }

  return {
    id: post.id,
    type: post.type,
    season: post.season ? findTerm(seasons, post.season, locale) : null,
    publishedAt: post.publishedAt,
    coverImage: { ...post.coverImage, alt: translation.coverAlt },
    title: translation.title,
    slug: translation.slug,
    excerpt: translation.excerpt,
    content: translation.content,
    seoTitle: translation.seoTitle,
    seoDescription: translation.seoDescription,
    readingTime: readingTime(translation.content),
    rooms: post.roomKeys.map((key) => findTerm(rooms, key, locale)),
    category: findTerm(categories, post.categoryKey, locale),
    tags: post.tagKeys.map((key) => findTerm(tags, key, locale)),
  };
}

// In phase 2 a foreign key guarantees the term exists; here we fail loudly instead.
// Generic like localizeTerm, so a season comes back as a LocalizedSeason.
function findTerm<T extends TaxonomyTerm>(
  terms: T[],
  key: string,
  locale: Locale,
): LocalizedTerm & Pick<T, "key"> {
  const term = terms.find((item) => item.key === key);
  if (!term) {
    throw new Error(`Unknown taxonomy key "${key}"`);
  }
  return localizeTerm(term, locale);
}
