import "server-only";
import { and, asc, count, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "next-intl";
import type { Season } from "@/config/site";
import { db } from "@/db";
import {
  categories,
  categoryTranslations,
  media,
  postRooms,
  posts,
  postTags,
  postTranslations,
  rooms,
  roomTranslations,
  seasons,
  seasonTranslations,
  tags,
  tagTranslations,
} from "@/db/schema";
import { POSTS_TAG, postTag, TAXONOMY_TAG } from "@/lib/cache-tags";
import { type TermRow, toLocalizedPost } from "@/lib/content/localize-post";
import { contentMediaIds } from "@/lib/content/rich-text";
import type { ContentImage, LocalizedArticle, LocalizedPost } from "@/lib/content/types";

// Posts read from Postgres. Only published posts are ever returned, and of
// those only their ready translations (post_translations.ready, set with
// translationReadiness() on every save): a translation still being written
// does not exist for the site, in its listings, pages or hreflang links. A few
// helpers that read no posts (IMAGE_ALT, findPostRooms, findContentImages)
// also serve the studio's preview of any article (src/lib/studio/preview.ts).
//
// "use cache" stores a function's result, keyed by its arguments. Pages built
// from these functions can then be prerendered: with Cache Components, an
// uncached query is request-time data and has to wait for a visit.
//
// cacheLife("max") keeps a result for up to 30 days before it is refreshed in
// the background. Content changes reach the site sooner through the tags in
// src/lib/cache-tags.ts, which the code that changes content invalidates.

// An image's alt text in each locale, for covers and for the images of the
// text. Spanish falls back to English, which is always set (media.alt_en is
// NOT NULL). A Record, so that adding a locale fails to compile until it has
// an entry here. The studio's preview (src/lib/studio/preview.ts) uses it
// too.
export const IMAGE_ALT: Record<Locale, SQL<string>> = {
  en: sql<string>`${media.altEn}`,
  es: sql<string>`coalesce(${media.altEs}, ${media.altEn})`,
};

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
  "use cache";
  cacheLife("max");
  cacheTag(POSTS_TAG, TAXONOMY_TAG);
  // and() skips the undefined conditions, so each filter applies only when set.
  const where = and(
    season === undefined ? undefined : eq(seasons.key, season),
    categoryKey === undefined ? undefined : eq(categories.key, categoryKey),
    roomKey === undefined ? undefined : inArray(posts.id, postIdsInRoom(roomKey)),
  );
  return findLocalizedPosts(locale, where, limit);
}

// How many published posts in `locale` each room has, keyed by room key.
// Rooms without posts are left out.
export async function getPostCountsByRoom(locale: Locale): Promise<Record<string, number>> {
  "use cache";
  cacheLife("max");
  cacheTag(POSTS_TAG);
  const rows = await db
    .select({ key: rooms.key, count: count() })
    .from(postRooms)
    .innerJoin(rooms, eq(rooms.id, postRooms.roomId))
    .innerJoin(posts, eq(posts.id, postRooms.postId))
    .innerJoin(
      postTranslations,
      and(eq(postTranslations.postId, posts.id), eq(postTranslations.locale, locale)),
    )
    .where(and(eq(posts.status, "published"), eq(postTranslations.ready, true)))
    .groupBy(rooms.key);

  return Object.fromEntries(rows.map((row) => [row.key, row.count]));
}

// A published article for its page: the post, and the images of its text.
export async function getPostBySlug(
  locale: Locale,
  slug: string,
): Promise<LocalizedArticle | null> {
  "use cache";
  cacheLife("max");
  const [post] = await findLocalizedPosts(locale, eq(postTranslations.slug, slug), 1);

  // The tag depends on the result. A post found is invalidated with its own
  // tag. A slug that matched nothing may match once a post is published, so
  // it is invalidated with all posts.
  if (!post) {
    cacheTag(POSTS_TAG);
    return null;
  }
  cacheTag(postTag(post.id), TAXONOMY_TAG);
  // In the same cache entry, with the same tags: changing an image's alt
  // text expires the articles that show it (updateImageAlt).
  const images = await findContentImages(locale, contentMediaIds(post.content));
  return { ...post, images };
}

// Same season first (all-year posts share a season too), then a shared room.
// Posts with neither are left out.
//
// Not cached itself: its argument is a post, which would become part of the
// cache key. getPosts, which does the query, is cached, with its tags. The
// post may be a draft, in the studio's preview: only its id, season and
// rooms are needed.
export async function getRelatedPosts(
  post: Pick<LocalizedPost, "id" | "season" | "rooms">,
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

// The slug of each ready translation of a published post, e.g.
// { en: "dried-hydrangeas" }. Locales without one are left out.
export async function getPostSlugs(postId: string): Promise<Partial<Record<Locale, string>>> {
  "use cache";
  cacheLife("max");
  cacheTag(postTag(postId));
  const rows = await db
    .select({ locale: postTranslations.locale, slug: postTranslations.slug })
    .from(postTranslations)
    .innerJoin(posts, eq(posts.id, postTranslations.postId))
    .where(
      and(eq(posts.id, postId), eq(posts.status, "published"), eq(postTranslations.ready, true)),
    )
    .orderBy(asc(postTranslations.locale));

  return Object.fromEntries(rows.map((row) => [row.locale, row.slug]));
}

// Every { locale, slug } pair that has a published page, for generateStaticParams.
export async function getAllPostParams(): Promise<{ locale: Locale; slug: string }[]> {
  "use cache";
  cacheLife("max");
  cacheTag(POSTS_TAG);
  return db
    .select({ locale: postTranslations.locale, slug: postTranslations.slug })
    .from(postTranslations)
    .innerJoin(posts, eq(posts.id, postTranslations.postId))
    .where(and(eq(posts.status, "published"), eq(postTranslations.ready, true)))
    .orderBy(asc(postTranslations.locale), asc(posts.publishedAt));
}

// Published posts with a ready translation in `locale` that match `where`,
// newest first, with their rooms and tags. Always three queries, however many posts there are:
//   1. the posts, joined with their translation, cover, season and category;
//   2. the rooms of all those posts at once;
//   3. the tags of all those posts at once.
async function findLocalizedPosts(
  locale: Locale,
  where: SQL | undefined,
  limit?: number,
): Promise<LocalizedPost[]> {
  const query = db
    .select({
      id: posts.id,
      type: posts.type,
      publishedAt: posts.publishedAt,
      locale: postTranslations.locale,
      title: postTranslations.title,
      slug: postTranslations.slug,
      excerpt: postTranslations.excerpt,
      content: postTranslations.content,
      seoTitle: postTranslations.seoTitle,
      seoDescription: postTranslations.seoDescription,
      readingTime: postTranslations.readingTime,
      coverUrl: media.url,
      coverWidth: media.width,
      coverHeight: media.height,
      coverAlt: IMAGE_ALT[locale],
      coverFocalX: media.focalX,
      coverFocalY: media.focalY,
      seasonKey: seasons.key,
      seasonName: seasonTranslations.name,
      seasonSlug: seasonTranslations.slug,
      categoryKey: categories.key,
      categoryName: categoryTranslations.name,
      categorySlug: categoryTranslations.slug,
    })
    .from(posts)
    // INNER JOIN: a post without a ready translation in `locale` is left out.
    .innerJoin(
      postTranslations,
      and(
        eq(postTranslations.postId, posts.id),
        eq(postTranslations.locale, locale),
        eq(postTranslations.ready, true),
      ),
    )
    // INNER JOIN is safe for the cover and the category: the CHECK constraint
    // posts_complete_unless_draft makes them required once a post is published.
    .innerJoin(media, eq(media.id, posts.coverMediaId))
    .innerJoin(categories, eq(categories.id, posts.categoryId))
    // LEFT JOIN keeps the post when there is nothing to join: an all-year post
    // has no season. A missing translation comes back as null, and
    // toLocalizedPost reports it.
    .leftJoin(seasons, eq(seasons.id, posts.seasonId))
    .leftJoin(
      seasonTranslations,
      and(eq(seasonTranslations.seasonId, seasons.id), eq(seasonTranslations.locale, locale)),
    )
    .leftJoin(
      categoryTranslations,
      and(
        eq(categoryTranslations.categoryId, categories.id),
        eq(categoryTranslations.locale, locale),
      ),
    )
    .where(and(eq(posts.status, "published"), where))
    // The id breaks ties, so posts published at the same time keep one order.
    .orderBy(desc(posts.publishedAt), asc(posts.id))
    // $dynamic lets the query take .limit() conditionally, below.
    .$dynamic();

  const rows = await (limit === undefined ? query : query.limit(limit));
  if (rows.length === 0) {
    return [];
  }

  const postIds = rows.map((row) => row.id);
  const [roomRows, tagRows] = await Promise.all([
    findPostRooms(locale, postIds),
    db
      .select({
        postId: postTags.postId,
        key: tags.key,
        name: tagTranslations.name,
        slug: tagTranslations.slug,
      })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      // INNER JOIN, unlike the rooms: a tag may have no Spanish name (the
      // studio only requires it for rooms and categories), and a tag missing
      // in `locale` is left out of the post instead of failing its page.
      .innerJoin(
        tagTranslations,
        and(eq(tagTranslations.tagId, tags.id), eq(tagTranslations.locale, locale)),
      )
      .where(inArray(postTags.postId, postIds))
      .orderBy(asc(postTags.position)),
  ]);

  // Map.groupBy keeps the order of the rows, so each post's rooms and tags
  // stay sorted by position.
  const roomsByPost = Map.groupBy(roomRows, (row) => row.postId);
  const tagsByPost = Map.groupBy(tagRows, (row) => row.postId);

  return rows.map((row) =>
    toLocalizedPost(row, roomsByPost.get(row.id) ?? [], tagsByPost.get(row.id) ?? []),
  );
}

// The rooms of these posts, all at once, in each post's order, with their
// names in `locale`. Also for the studio's preview, whatever the posts'
// status.
export async function findPostRooms(locale: Locale, postIds: string[]): Promise<TermRow[]> {
  return db
    .select({
      postId: postRooms.postId,
      key: rooms.key,
      name: roomTranslations.name,
      slug: roomTranslations.slug,
    })
    .from(postRooms)
    .innerJoin(rooms, eq(rooms.id, postRooms.roomId))
    .leftJoin(
      roomTranslations,
      and(eq(roomTranslations.roomId, rooms.id), eq(roomTranslations.locale, locale)),
    )
    .where(inArray(postRooms.postId, postIds))
    .orderBy(asc(postRooms.position));
}

// The images of an article's text, by id, with their alt text in `locale`.
// One query, however many images the text has: one per image would send a
// query for each, one after another (the N+1 problem). An id the library no
// longer has is left out, and the article shows without that image. Also
// for the studio's preview.
export async function findContentImages(
  locale: Locale,
  ids: number[],
): Promise<Map<number, ContentImage>> {
  if (ids.length === 0) {
    return new Map();
  }
  const rows = await db
    .select({
      id: media.id,
      src: media.url,
      width: media.width,
      height: media.height,
      alt: IMAGE_ALT[locale],
    })
    .from(media)
    .where(inArray(media.id, ids));
  return new Map(rows.map(({ id, ...image }) => [id, image]));
}

// The ids of the posts in a room, as a subquery: posts.id IN (SELECT …).
function postIdsInRoom(roomKey: string) {
  return db
    .select({ id: postRooms.postId })
    .from(postRooms)
    .innerJoin(rooms, eq(rooms.id, postRooms.roomId))
    .where(eq(rooms.key, roomKey));
}

function relatedScore(
  post: Pick<LocalizedPost, "season" | "rooms">,
  candidate: LocalizedPost,
): number {
  // Two all-year posts (season null) compare undefined === undefined: same season.
  const sameSeason = candidate.season?.key === post.season?.key;
  const sharesRoom = candidate.rooms.some((room) =>
    post.rooms.some((postRoom) => postRoom.key === room.key),
  );
  return (sameSeason ? 2 : 0) + (sharesRoom ? 1 : 0);
}
