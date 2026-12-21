import "server-only";
import { and, asc, desc, eq, ilike, inArray, or, type SQL, sql } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { db } from "@/db";
import { media, posts, postTranslations, rooms, roomTranslations } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import type { ImageUsage, StudioImage, StudioImageDetail } from "./media-list";
import { escapeLikePattern } from "./post-list";
import { withTitles } from "./posts";

// The studio's image library, for editors and admins. As in posts.ts, it
// caches nothing: each request reads the database as it is.

// The columns of a StudioImage, for every query that returns one.
export const STUDIO_IMAGE_COLUMNS = {
  id: media.id,
  url: media.url,
  width: media.width,
  height: media.height,
  altEn: media.altEn,
  altEs: media.altEs,
  focalX: media.focalX,
  focalY: media.focalY,
};

export type StudioImageList = {
  images: StudioImage[];
  // How many images match the search, on every page.
  total: number;
};

type GetStudioImagesOptions = {
  // Part of an alt text, in either language.
  query?: string;
  offset: number;
  limit: number;
};

// The images, newest first, a slice at a time: the library asks for the
// first `limit`, the picker for one page after another.
export async function getStudioImages({
  query,
  offset,
  limit,
}: GetStudioImagesOptions): Promise<StudioImageList> {
  await requireRole("editor", "/studio/media");

  // ILIKE ignores case, and the search travels as a query parameter, never
  // inside the SQL. alt_es may be null: ILIKE is then not true, and the
  // English text decides.
  const pattern = query ? `%${escapeLikePattern(query)}%` : undefined;
  const where = pattern ? or(ilike(media.altEn, pattern), ilike(media.altEs, pattern)) : undefined;

  const [total, images] = await Promise.all([
    db.$count(media, where),
    db
      .select(STUDIO_IMAGE_COLUMNS)
      .from(media)
      .where(where)
      // The id breaks ties: the sample images share their created_at.
      .orderBy(desc(media.createdAt), desc(media.id))
      .limit(limit)
      .offset(offset),
  ]);

  return { images, total };
}

// One image with its file's details and where it is used, for the detail
// panel. null when no image has this id.
export async function getStudioImageDetail(id: number): Promise<StudioImageDetail | null> {
  await requireRole("editor", "/studio/media");

  const [image] = await db
    .select({
      ...STUDIO_IMAGE_COLUMNS,
      sizeBytes: media.sizeBytes,
      mimeType: media.mimeType,
      createdAt: media.createdAt,
    })
    .from(media)
    .where(eq(media.id, id));

  if (!image) {
    return null;
  }
  return { ...image, usages: await findImageUsages(image.id) };
}

// The images of an article's text, for its editor: each image once, in no
// particular order. An id the library no longer has is left out, and the
// editor shows a notice in its place.
export async function getStudioImagesByIds(ids: number[]): Promise<StudioImage[]> {
  await requireRole("editor", "/studio/posts");

  if (ids.length === 0) {
    return [];
  }
  return db.select(STUDIO_IMAGE_COLUMNS).from(media).where(inArray(media.id, ids));
}

// Everywhere an image appears: as an article's cover, inside an article's
// text, and as a room's photo. Three queries at once, then the articles'
// titles. Only for the functions here and in media-actions.ts, which check
// the role before calling it.
export async function findImageUsages(id: number): Promise<ImageUsage[]> {
  const [coverRows, contentRows, roomRows] = await Promise.all([
    db
      .select({ id: posts.id, status: posts.status, updatedAt: posts.updatedAt })
      .from(posts)
      .where(eq(posts.coverMediaId, id))
      .orderBy(desc(posts.updatedAt)),
    db
      .select({
        id: posts.id,
        status: posts.status,
        updatedAt: posts.updatedAt,
        locale: postTranslations.locale,
      })
      .from(postTranslations)
      .innerJoin(posts, eq(posts.id, postTranslations.postId))
      .where(containsImage(id))
      // The locale enum sorts in the site's order: en, es.
      .orderBy(desc(posts.updatedAt), asc(postTranslations.locale)),
    db
      .select({
        // A room without a name in the studio's language shows its key.
        name: sql<string>`coalesce(${roomTranslations.name}, ${rooms.key})`,
      })
      .from(rooms)
      .leftJoin(
        roomTranslations,
        and(
          eq(roomTranslations.roomId, rooms.id),
          eq(roomTranslations.locale, siteConfig.studioLocale),
        ),
      )
      .where(eq(rooms.coverMediaId, id))
      .orderBy(asc(rooms.id)),
  ]);

  // One row per translation: an image in both languages of an article is
  // one usage, in two languages. Map.groupBy keeps the rows' order.
  const contentByPost = Map.groupBy(contentRows, (row) => row.id);
  const contentPosts = [...contentByPost.values()].map(([{ id, status, updatedAt }]) => ({
    id,
    status,
    updatedAt,
  }));

  const [covers, inContent] = await Promise.all([withTitles(coverRows), withTitles(contentPosts)]);

  return [
    ...covers.map((post): ImageUsage => ({ kind: "cover", postId: post.id, title: post.title })),
    ...inContent.map((post): ImageUsage => ({
      kind: "content",
      postId: post.id,
      title: post.title,
      locales: (contentByPost.get(post.id) ?? []).map((row) => row.locale),
    })),
    ...roomRows.map((room): ImageUsage => ({ kind: "room", name: room.name })),
  ];
}

// True when a translation's content shows this image: an image node with
// its id among the document's blocks, where the model keeps images. @> is
// JSONB containment: the left document contains the right one, and an
// array contains another when every element of the second matches some
// element of the first. So this matches any document whose blocks include
// { type: "image", attrs: { mediaId: id } }, whatever else that node and the
// document hold.
//
// The JSON travels as a query parameter, never inside the SQL.
export function containsImage(id: number): SQL {
  const pattern = { content: [{ type: "image", attrs: { mediaId: id } }] };
  return sql`${postTranslations.content} @> ${JSON.stringify(pattern)}::jsonb`;
}
