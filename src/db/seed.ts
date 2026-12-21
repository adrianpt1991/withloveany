// Copies the sample taxonomy and posts (src/content/sample/) into the database.
//
// Idempotent: every insert is an upsert on a natural key (a term's key, an
// image's URL, a post's fixed id), so running it again updates the same rows
// instead of adding new ones. Everything runs in one transaction: if any
// statement fails, nothing is written.
//
// Usage: pnpm db:seed. It refuses to run unless the database is the Neon
// "development" branch; ALLOW_NON_DEV_DATABASE=true is the explicit override.

import { statSync } from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { getTableName, inArray, sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import type { Locale } from "next-intl";
import { Pool } from "pg";
import { toRichTextDoc } from "@/content/sample/content";
import { posts as samplePosts } from "@/content/sample/posts";
import * as sample from "@/content/sample/taxonomy";
import type { SampleImageNode, SamplePostTranslation } from "@/content/sample/types";
import { routing } from "@/i18n/routing";
import { readingTime } from "@/lib/content/reading-time";
import { translationReadiness } from "@/lib/content/translation-readiness";
import type { ImageFile, TaxonomyTerm } from "@/lib/content/types";
import { getDatabaseUrlUnpooled } from "@/lib/env";
import { assertDevelopmentDatabase } from "./guard";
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
} from "./schema";

// Next.js loads .env.local by itself; a script has to do it. The env functions
// read process.env only when called, so the imports above are safe.
loadEnvConfig(process.cwd());

// The type of `tx` inside db.transaction(), for the helpers below.
type Transaction = Parameters<Parameters<NodePgDatabase["transaction"]>[0]>[0];

type IdsByKey = Map<string, number>;

type TermIds = {
  seasons: IdsByKey;
  rooms: IdsByKey;
  categories: IdsByKey;
  tags: IdsByKey;
};

async function main() {
  const url = getDatabaseUrlUnpooled();
  // Before connecting: a refused run never touches the database.
  assertDevelopmentDatabase(url);

  const pool = new Pool({ connectionString: url });
  const db = drizzle({ client: pool });

  try {
    console.log("Seeding sample content…");
    await db.transaction(async (tx) => {
      const mediaIds = await seedMedia(tx);
      const termIds = await seedTaxonomy(tx, mediaIds);
      await seedPosts(tx, mediaIds, termIds);
    });
    console.log("Done. Rows per table:");
    await printCounts(db);
  } finally {
    // Closes the connections, so the process can exit.
    await pool.end();
  }
}

// The sample images are JPEG files; the image library also takes PNG and WebP.
const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

// Every distinct sample image: the covers of posts and rooms, and the
// images inside the posts' text. They stay static files in public/, not in
// Blob, so their rows have no pathname. Returns the id of each URL.
async function seedMedia(tx: Transaction): Promise<IdsByKey> {
  const images = new Map<string, ImageFile>();
  for (const post of samplePosts) {
    images.set(post.coverImage.src, post.coverImage);
  }
  for (const post of samplePosts) {
    for (const translation of Object.values(post.translations)) {
      for (const block of contentImages(translation)) {
        images.set(block.attrs.src, block.attrs);
      }
    }
  }
  for (const room of sample.rooms) {
    if (room.coverImage) {
      images.set(room.coverImage.src, room.coverImage);
    }
  }

  const alts = sampleAltTexts();
  const rows = await tx
    .insert(media)
    .values(
      [...images.values()].map(({ src, width, height }) => {
        const alt = alts.get(src);
        if (!alt?.en) {
          throw new Error(`The sample image "${src}" has no English alt text`);
        }
        return {
          url: src,
          pathname: null,
          width,
          height,
          sizeBytes: statSync(path.join(process.cwd(), "public", src)).size,
          mimeType: mimeTypeOf(src),
          altEn: alt.en,
          altEs: alt.es ?? null,
        };
      }),
    )
    .onConflictDoUpdate({
      target: media.url,
      // Not the focal point: a run keeps the one chosen in /studio/media.
      set: {
        width: excluded(media.width),
        height: excluded(media.height),
        sizeBytes: excluded(media.sizeBytes),
        mimeType: excluded(media.mimeType),
        altEn: excluded(media.altEn),
        altEs: excluded(media.altEs),
        updatedAt: sql`now()`,
      },
    })
    .returning({ id: media.id, url: media.url });

  return new Map(rows.map((row) => [row.url, row.id]));
}

// The alt text of each sample image, per locale: a post's cover alt first,
// then the alt of the image nodes in the posts' content. That second source
// covers the images of the text, and the room photos, which are not the
// cover of any post.
function sampleAltTexts(): Map<string, Partial<Record<Locale, string>>> {
  const alts = new Map<string, Partial<Record<Locale, string>>>();
  // The first alt found for an image and locale wins.
  function add(src: string, locale: Locale, alt: string) {
    const byLocale = alts.get(src) ?? {};
    byLocale[locale] ??= alt;
    alts.set(src, byLocale);
  }

  for (const post of samplePosts) {
    for (const locale of routing.locales) {
      const translation = post.translations[locale];
      if (translation) {
        add(post.coverImage.src, locale, translation.coverAlt);
      }
    }
  }
  for (const post of samplePosts) {
    for (const locale of routing.locales) {
      for (const block of contentImages(post.translations[locale])) {
        add(block.attrs.src, locale, block.attrs.alt);
      }
    }
  }
  return alts;
}

// The images in the text of one translation of a sample post; none for a
// translation the post does not have. Image nodes are always top-level
// blocks of the document.
function contentImages(translation: SamplePostTranslation | undefined): SampleImageNode[] {
  return translation?.content.content.filter((block) => block.type === "image") ?? [];
}

// A typo in the sample data, such as an unknown extension, fails loudly.
function mimeTypeOf(src: string): string {
  const mimeType = MIME_TYPES[path.extname(src).toLowerCase()];
  if (mimeType === undefined) {
    throw new Error(`Unknown image type for "${src}" in the sample data`);
  }
  return mimeType;
}

// The four taxonomies and their translations. On a first run the terms are
// inserted in the order of the sample data, and rooms and categories get that
// order as their sort_order. A later run keeps the order chosen in
// /studio/taxonomy, as it keeps the focal points.
async function seedTaxonomy(tx: Transaction, mediaIds: IdsByKey): Promise<TermIds> {
  // Tables with only a key get a no-op update (key = excluded.key) instead of
  // DO NOTHING, so RETURNING also gives back the rows that already existed.
  const seasonRows = await tx
    .insert(seasons)
    .values(sample.seasons.map((season) => ({ key: season.key })))
    .onConflictDoUpdate({ target: seasons.key, set: { key: excluded(seasons.key) } })
    .returning({ id: seasons.id, key: seasons.key });
  const seasonIds = new Map(seasonRows.map((row) => [row.key, row.id]));
  await tx
    .insert(seasonTranslations)
    .values(
      translationRows(sample.seasons, seasonIds).map(({ termId, ...row }) => ({
        seasonId: termId,
        ...row,
      })),
    )
    .onConflictDoUpdate({
      target: [seasonTranslations.seasonId, seasonTranslations.locale],
      set: { name: excluded(seasonTranslations.name), slug: excluded(seasonTranslations.slug) },
    });

  const roomRows = await tx
    .insert(rooms)
    .values(
      sample.rooms.map((room, index) => ({
        key: room.key,
        coverMediaId: room.coverImage ? idOf(mediaIds, room.coverImage.src) : null,
        sortOrder: index + 1,
      })),
    )
    .onConflictDoUpdate({ target: rooms.key, set: { coverMediaId: excluded(rooms.coverMediaId) } })
    .returning({ id: rooms.id, key: rooms.key });
  const roomIds = new Map(roomRows.map((row) => [row.key, row.id]));
  await tx
    .insert(roomTranslations)
    .values(
      translationRows(sample.rooms, roomIds).map(({ termId, ...row }) => ({
        roomId: termId,
        ...row,
      })),
    )
    .onConflictDoUpdate({
      target: [roomTranslations.roomId, roomTranslations.locale],
      set: { name: excluded(roomTranslations.name), slug: excluded(roomTranslations.slug) },
    });

  const categoryRows = await tx
    .insert(categories)
    .values(
      sample.categories.map((category, index) => ({ key: category.key, sortOrder: index + 1 })),
    )
    .onConflictDoUpdate({ target: categories.key, set: { key: excluded(categories.key) } })
    .returning({ id: categories.id, key: categories.key });
  const categoryIds = new Map(categoryRows.map((row) => [row.key, row.id]));
  await tx
    .insert(categoryTranslations)
    .values(
      translationRows(sample.categories, categoryIds).map(({ termId, ...row }) => ({
        categoryId: termId,
        ...row,
      })),
    )
    .onConflictDoUpdate({
      target: [categoryTranslations.categoryId, categoryTranslations.locale],
      set: {
        name: excluded(categoryTranslations.name),
        slug: excluded(categoryTranslations.slug),
      },
    });

  const tagRows = await tx
    .insert(tags)
    .values(sample.tags.map((tag) => ({ key: tag.key })))
    .onConflictDoUpdate({ target: tags.key, set: { key: excluded(tags.key) } })
    .returning({ id: tags.id, key: tags.key });
  const tagIds = new Map(tagRows.map((row) => [row.key, row.id]));
  await tx
    .insert(tagTranslations)
    .values(
      translationRows(sample.tags, tagIds).map(({ termId, ...row }) => ({
        tagId: termId,
        ...row,
      })),
    )
    .onConflictDoUpdate({
      target: [tagTranslations.tagId, tagTranslations.locale],
      set: { name: excluded(tagTranslations.name), slug: excluded(tagTranslations.slug) },
    });

  return { seasons: seasonIds, rooms: roomIds, categories: categoryIds, tags: tagIds };
}

// Posts, their translations, and their rooms and tags.
async function seedPosts(tx: Transaction, mediaIds: IdsByKey, termIds: TermIds) {
  await tx
    .insert(posts)
    .values(
      samplePosts.map((post) => ({
        id: post.id,
        type: post.type,
        status: post.status,
        coverMediaId: idOf(mediaIds, post.coverImage.src),
        seasonId: post.season ? idOf(termIds.seasons, post.season) : null,
        categoryId: idOf(termIds.categories, post.categoryKey),
        publishedAt: new Date(post.publishedAt),
        // The sample posts are published once, on their date.
        firstPublishedAt: post.status === "published" ? new Date(post.publishedAt) : null,
      })),
    )
    .onConflictDoUpdate({
      target: posts.id,
      set: {
        type: excluded(posts.type),
        status: excluded(posts.status),
        coverMediaId: excluded(posts.coverMediaId),
        seasonId: excluded(posts.seasonId),
        categoryId: excluded(posts.categoryId),
        publishedAt: excluded(posts.publishedAt),
        firstPublishedAt: excluded(posts.firstPublishedAt),
        updatedAt: sql`now()`,
      },
    });

  await tx
    .insert(postTranslations)
    .values(
      samplePosts.flatMap((post) =>
        routing.locales.flatMap((locale) => {
          const translation = post.translations[locale];
          if (!translation) {
            return [];
          }
          // Each image of the text gets its id in the library.
          const content = toRichTextDoc(translation.content, (src) => idOf(mediaIds, src));
          const { ready } = translationReadiness({ ...translation, content });
          return [
            {
              postId: post.id,
              locale,
              title: translation.title,
              slug: translation.slug,
              excerpt: translation.excerpt,
              content,
              seoTitle: translation.seoTitle ?? null,
              seoDescription: translation.seoDescription ?? null,
              readingTime: readingTime(content),
              ready,
              // On the site since its post was published, if ready.
              firstPublishedAt:
                ready && post.status === "published" ? new Date(post.publishedAt) : null,
            },
          ];
        }),
      ),
    )
    .onConflictDoUpdate({
      target: [postTranslations.postId, postTranslations.locale],
      set: {
        title: excluded(postTranslations.title),
        slug: excluded(postTranslations.slug),
        excerpt: excluded(postTranslations.excerpt),
        content: excluded(postTranslations.content),
        seoTitle: excluded(postTranslations.seoTitle),
        seoDescription: excluded(postTranslations.seoDescription),
        readingTime: excluded(postTranslations.readingTime),
        ready: excluded(postTranslations.ready),
        firstPublishedAt: excluded(postTranslations.firstPublishedAt),
        // An editor open on this translation finds it changed (a conflict)
        // instead of saving over it.
        updatedAt: sql`now()`,
      },
    });

  // Links are replaced rather than upserted, so they match the sample lists
  // exactly, including any link removed from them.
  const postIds = samplePosts.map((post) => post.id);

  await tx.delete(postRooms).where(inArray(postRooms.postId, postIds));
  await tx.insert(postRooms).values(
    samplePosts.flatMap((post) =>
      post.roomKeys.map((key, position) => ({
        postId: post.id,
        roomId: idOf(termIds.rooms, key),
        position,
      })),
    ),
  );

  await tx.delete(postTags).where(inArray(postTags.postId, postIds));
  await tx.insert(postTags).values(
    samplePosts.flatMap((post) =>
      post.tagKeys.map((key, position) => ({
        postId: post.id,
        tagId: idOf(termIds.tags, key),
        position,
      })),
    ),
  );
}

async function printCounts(db: NodePgDatabase) {
  const tables = [
    seasons,
    seasonTranslations,
    rooms,
    roomTranslations,
    categories,
    categoryTranslations,
    tags,
    tagTranslations,
    media,
    posts,
    postTranslations,
    postRooms,
    postTags,
  ];
  const counts: Record<string, number> = {};
  for (const table of tables) {
    counts[getTableName(table)] = await db.$count(table);
  }
  console.table(counts);
}

// One row per term and locale, e.g. { termId: 1, locale: "es", name: "Salón",
// slug: "salon" }. Each caller renames termId to its own column.
function translationRows(terms: TaxonomyTerm[], ids: IdsByKey) {
  return terms.flatMap((term) =>
    routing.locales.map((locale) => ({
      termId: idOf(ids, term.key),
      locale,
      name: term.translations[locale].name,
      slug: term.translations[locale].slug,
    })),
  );
}

// The sample data refers to terms and images by key or URL: a miss is a typo
// in the sample data, so fail loudly.
function idOf(ids: IdsByKey, key: string): number {
  const id = ids.get(key);
  if (id === undefined) {
    throw new Error(`Unknown key "${key}" in the sample data`);
  }
  return id;
}

// In ON CONFLICT … DO UPDATE, `excluded` is the row that could not be inserted:
// excluded.name is the new name. Drizzle 0.45 has no helper for it.
function excluded(column: AnyPgColumn) {
  return sql.raw(`excluded."${column.name}"`);
}

main().catch((error: unknown) => {
  // Drizzle wraps database errors with the whole query and its parameters;
  // the database's own message, in `cause`, is the useful part.
  const reason = error instanceof Error && error.cause instanceof Error ? error.cause : error;
  console.error("Seed failed:", reason instanceof Error ? reason.message : reason);
  process.exitCode = 1;
});
