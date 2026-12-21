import "server-only";
import { and, asc, desc, eq, exists, ilike, inArray } from "drizzle-orm";
import type { Locale } from "next-intl";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import {
  categories,
  media,
  postRooms,
  posts,
  postTags,
  postTranslations,
  rooms,
  seasons,
  seasonTranslations,
  tags,
  users,
} from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import type { RichTextDoc } from "@/lib/content/types";
import { postIdSchema } from "@/lib/validation/post";
import type { StudioImage } from "./media-list";
import {
  countPages,
  escapeLikePattern,
  type PostListParams,
  POSTS_PER_PAGE,
  type StudioPost,
} from "./post-list";
import type { PostSettingsValues } from "./post-settings";
import { type PostRow, type PostSummary, summarizePost } from "./post-summary";

// The studio's articles, for editors and admins. Like dashboard.ts, it reads
// every post, whatever its status, and caches nothing: each request runs the
// queries again, so the list always shows the database as it is.

// One page of the list at /studio/posts.
export type StudioPostList = {
  posts: StudioPost[];
  // How many articles match the status and the search, on every page.
  total: number;
  // The page shown: the one asked for, or the last one if it asked for more.
  page: number;
  pageCount: number;
};

// The articles with a status and a title, newest edit first, one page at a
// time. Three queries: how many match, the page, and its titles.
export async function getStudioPosts({
  status,
  query,
  page,
}: PostListParams): Promise<StudioPostList> {
  await requireRole("editor", "/studio/posts");

  // and() leaves out the conditions that are undefined: with neither a status
  // nor a search, there is no WHERE.
  const where = and(
    status ? eq(posts.status, status) : undefined,
    // The post has a translation, in any language, whose title contains the
    // search. ILIKE ignores case. The search travels as a query parameter,
    // never inside the SQL, so it cannot change the query.
    query
      ? exists(
          db
            .select({ postId: postTranslations.postId })
            .from(postTranslations)
            .where(
              and(
                eq(postTranslations.postId, posts.id),
                ilike(postTranslations.title, `%${escapeLikePattern(query)}%`),
              ),
            ),
        )
      : undefined,
  );

  // The total comes first: it says how many pages there are, and a page
  // past the last one shows the last one.
  const total = await db.$count(posts, where);
  const pageCount = countPages(total);
  const currentPage = Math.min(page, pageCount);

  const rows = await db
    .select({
      id: posts.id,
      status: posts.status,
      updatedAt: posts.updatedAt,
      // LEFT JOINs: null without a season (all year) or without an author.
      season: seasonTranslations.name,
      author: users.name,
    })
    .from(posts)
    .leftJoin(
      seasonTranslations,
      and(
        eq(seasonTranslations.seasonId, posts.seasonId),
        eq(seasonTranslations.locale, siteConfig.studioLocale),
      ),
    )
    .leftJoin(users, eq(users.id, posts.authorId))
    .where(where)
    // The id breaks ties, so posts saved at the same time keep one order and
    // no post moves between pages.
    .orderBy(desc(posts.updatedAt), asc(posts.id))
    .limit(POSTS_PER_PAGE)
    .offset((currentPage - 1) * POSTS_PER_PAGE);

  return { posts: await withTitles(rows), total, page: currentPage, pageCount };
}

// An article for its page in the studio: its summary, and when it was last
// published (null unless it is published now).
export type StudioPostDetail = PostSummary & {
  publishedAt: Date | null;
  // The instant its day begins, in the site's time zone, while it is
  // scheduled; null otherwise.
  scheduledAt: Date | null;
};

// One article, for its page in the studio, whatever its status. null when
// no post has this id.
export async function getStudioPost(id: string): Promise<StudioPostDetail | null> {
  await requireRole("editor", `/studio/posts/${id}`);

  // The id comes from the URL. Postgres rejects text that is not a uuid with
  // an error, which would be a 500: a malformed id simply matches no post.
  if (!postIdSchema.safeParse(id).success) {
    return null;
  }

  const rows = await db
    .select({
      id: posts.id,
      status: posts.status,
      updatedAt: posts.updatedAt,
      publishedAt: posts.publishedAt,
      scheduledAt: posts.scheduledAt,
    })
    .from(posts)
    .where(eq(posts.id, id));

  const [post] = await withTitles(rows);
  return post ?? null;
}

// An article's saved settings, in the shape of its settings form: "" for
// all year and for no category yet, and the rooms and tags in their order.
// null when no post has this id.
export async function getStudioPostSettings(id: string): Promise<PostSettingsValues | null> {
  await requireRole("editor", `/studio/posts/${id}`);

  // As in getStudioPost: a malformed id matches no post.
  if (!postIdSchema.safeParse(id).success) {
    return null;
  }

  const [[post], roomRows, tagRows] = await Promise.all([
    // LEFT JOINs: a post may have no season (all year) and, while it is a
    // draft, no category.
    db
      .select({ season: seasons.key, categoryKey: categories.key })
      .from(posts)
      .leftJoin(seasons, eq(seasons.id, posts.seasonId))
      .leftJoin(categories, eq(categories.id, posts.categoryId))
      .where(eq(posts.id, id)),
    db
      .select({ key: rooms.key })
      .from(postRooms)
      .innerJoin(rooms, eq(rooms.id, postRooms.roomId))
      .where(eq(postRooms.postId, id))
      .orderBy(asc(postRooms.position)),
    db
      .select({ key: tags.key })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(eq(postTags.postId, id))
      .orderBy(asc(postTags.position)),
  ]);

  if (!post) {
    return null;
  }

  return {
    season: post.season ?? "",
    roomKeys: roomRows.map((row) => row.key),
    categoryKey: post.categoryKey ?? "",
    tagKeys: tagRows.map((row) => row.key),
  };
}

// An article's cover, for its settings. null when it has none, or when no
// post has this id (the page checks that with getStudioPost).
export async function getStudioPostCover(id: string): Promise<StudioImage | null> {
  await requireRole("editor", `/studio/posts/${id}`);

  // As in getStudioPost: a malformed id matches no post.
  if (!postIdSchema.safeParse(id).success) {
    return null;
  }

  // An INNER JOIN: a post without a cover returns no row. The columns are
  // those of STUDIO_IMAGE_COLUMNS (media.ts), which imports this file.
  const [cover] = await db
    .select({
      id: media.id,
      url: media.url,
      width: media.width,
      height: media.height,
      altEn: media.altEn,
      altEs: media.altEs,
      focalX: media.focalX,
      focalY: media.focalY,
    })
    .from(posts)
    .innerJoin(media, eq(media.id, posts.coverMediaId))
    .where(eq(posts.id, id));

  return cover ?? null;
}

// One translation of an article: the fields its editor edits.
export type StudioPostTranslation = {
  locale: Locale;
  title: string;
  slug: string;
  excerpt: string;
  content: RichTextDoc;
  // null when it has none, and the site uses the title and the excerpt.
  seoTitle: string | null;
  seoDescription: string | null;
  // When it first appeared on the site, or null if it never has: from then
  // on its slug is locked.
  firstPublishedAt: Date | null;
  // When it was last saved: the editor sends it back with each save
  // (optimistic concurrency, in savePostTranslation).
  updatedAt: Date;
};

// An article's translation in `locale`, for its tab in the editor. null when
// it has none in that language, or no post has this id.
export async function getStudioPostTranslation(
  id: string,
  locale: Locale,
): Promise<StudioPostTranslation | null> {
  await requireRole("editor", `/studio/posts/${id}`);

  // As in getStudioPost: a malformed id matches no post.
  if (!postIdSchema.safeParse(id).success) {
    return null;
  }

  const [translation] = await db
    .select({
      locale: postTranslations.locale,
      title: postTranslations.title,
      slug: postTranslations.slug,
      excerpt: postTranslations.excerpt,
      content: postTranslations.content,
      seoTitle: postTranslations.seoTitle,
      seoDescription: postTranslations.seoDescription,
      firstPublishedAt: postTranslations.firstPublishedAt,
      updatedAt: postTranslations.updatedAt,
    })
    .from(postTranslations)
    .where(and(eq(postTranslations.postId, id), eq(postTranslations.locale, locale)));

  return translation ?? null;
}

// Adds each post's title and languages, each with whether it is ready, with
// one query for the translations of all of them, whatever their number. Only
// for the functions here and in dashboard.ts, which check the role before
// calling it.
export async function withTitles<T extends PostRow>(
  rows: T[],
): Promise<(T & Pick<PostSummary, "title" | "languages">)[]> {
  if (rows.length === 0) {
    return [];
  }

  const translations = await db
    .select({
      postId: postTranslations.postId,
      locale: postTranslations.locale,
      title: postTranslations.title,
      ready: postTranslations.ready,
    })
    .from(postTranslations)
    .where(
      inArray(
        postTranslations.postId,
        rows.map((row) => row.id),
      ),
    );

  const translationsByPost = Map.groupBy(translations, (translation) => translation.postId);
  return rows.map((row) => summarizePost(row, translationsByPost.get(row.id) ?? []));
}
