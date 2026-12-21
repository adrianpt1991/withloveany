import "server-only";
import { and, asc, eq } from "drizzle-orm";
import type { Locale } from "next-intl";
import { db } from "@/db";
import { media, posts, postTranslations, seasons, seasonTranslations } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { contentMediaIds } from "@/lib/content/rich-text";
import type { ArticlePageData, PostStatus } from "@/lib/content/types";
import { findContentImages, findPostRooms, IMAGE_ALT } from "@/lib/posts";
import { postIdSchema } from "@/lib/validation/post";
import { toPreviewArticle } from "./preview-article";

// The studio's preview of an article (/preview/[id]): what is saved, as the
// site will show it, whatever the article's status. Like the rest of
// src/lib/studio/, for editors and admins only, and never cached: each
// request reads the database as it is, so the preview shows the last save.

export type PreviewArticle = {
  status: PostStatus;
  article: ArticlePageData;
  // The languages it is translated into, in the site's order: each has its
  // own preview.
  locales: Locale[];
};

// One article in `locale`. null when no post has this id, or it has no
// translation in `locale`. callbackUrl is the preview's own path, to come
// back to after signing in.
export async function getPreviewArticle(
  id: string,
  locale: Locale,
  callbackUrl: string,
): Promise<PreviewArticle | null> {
  await requireRole("editor", callbackUrl);

  // The id comes from the URL. Postgres rejects text that is not a uuid with
  // an error, which would be a 500: a malformed id simply matches no post.
  if (!postIdSchema.safeParse(id).success) {
    return null;
  }

  const [row] = await db
    .select({
      id: posts.id,
      status: posts.status,
      publishedAt: posts.publishedAt,
      scheduledAt: posts.scheduledAt,
      locale: postTranslations.locale,
      title: postTranslations.title,
      excerpt: postTranslations.excerpt,
      content: postTranslations.content,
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
    })
    .from(posts)
    // INNER JOIN: without a translation in `locale`, there is nothing to show.
    .innerJoin(
      postTranslations,
      and(eq(postTranslations.postId, posts.id), eq(postTranslations.locale, locale)),
    )
    // LEFT JOINs: a draft may have no cover yet, and any post may belong to
    // all year. Unlike the site's query (src/lib/posts.ts), the category is
    // not read: the article's page does not show it, and a draft may lack it.
    .leftJoin(media, eq(media.id, posts.coverMediaId))
    .leftJoin(seasons, eq(seasons.id, posts.seasonId))
    .leftJoin(
      seasonTranslations,
      and(eq(seasonTranslations.seasonId, seasons.id), eq(seasonTranslations.locale, locale)),
    )
    .where(eq(posts.id, id));

  if (!row) {
    return null;
  }

  // Once the text is known: one query for all its images.
  const [rooms, images, translations] = await Promise.all([
    findPostRooms(locale, [id]),
    findContentImages(locale, contentMediaIds(row.content)),
    db
      .select({ locale: postTranslations.locale })
      .from(postTranslations)
      .where(eq(postTranslations.postId, id))
      .orderBy(asc(postTranslations.locale)),
  ]);

  return {
    status: row.status,
    article: toPreviewArticle(row, rooms, images, new Date()),
    locales: translations.map((translation) => translation.locale),
  };
}
