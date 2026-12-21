import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { RichTextDoc } from "@/lib/content/types";
import { users } from "./auth";
import { localeEnum, postStatusEnum, postTypeEnum } from "./enums";
import { media } from "./media";
import { categories, rooms, seasons, tags } from "./taxonomy";

// Shared fields of a post. A uuid, unlike the taxonomy's integer ids, because
// posts appear in URLs and APIs (/studio/posts/[id], reactions, bookmarks).
//
// A draft may be incomplete; anything else must have a cover and a category,
// and a date for its status. The CHECK constraints guarantee it, so code that
// reads published posts can rely on those fields.
export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: postTypeEnum("type").notNull().default("article"),
    status: postStatusEnum("status").notNull().default("draft"),
    // The user who created the post. null for the sample posts, which the seed
    // writes before anyone signs in, and for the posts of a deleted user: they
    // stay, without an author.
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    coverMediaId: integer("cover_media_id").references(() => media.id, { onDelete: "restrict" }),
    // null means the post belongs to all year.
    seasonId: integer("season_id").references(() => seasons.id, { onDelete: "restrict" }),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "restrict" }),
    // The last time it was published: publishing again after unpublishing
    // moves it.
    publishedAt: timestamp("published_at", { withTimezone: true }),
    // The first time it was published, which never changes afterwards.
    firstPublishedAt: timestamp("first_published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // Set by Drizzle on every update made through it, not by a database trigger.
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check(
      "posts_complete_unless_draft",
      sql`${t.status} = 'draft' or (${t.coverMediaId} is not null and ${t.categoryId} is not null)`,
    ),
    check(
      "posts_published_at_set",
      sql`${t.status} <> 'published' or ${t.publishedAt} is not null`,
    ),
    check(
      "posts_first_published_at_set",
      sql`${t.status} <> 'published' or ${t.firstPublishedAt} is not null`,
    ),
    check(
      "posts_scheduled_at_set",
      sql`${t.status} <> 'scheduled' or ${t.scheduledAt} is not null`,
    ),
    // The main listing: published posts, newest first.
    index("posts_status_published_at_idx").on(t.status, t.publishedAt),
  ],
);

// The constraint that keeps a slug unique within its locale. Named here, with
// the name Drizzle gave it in drizzle/0001_posts.sql, so the Server Action
// that saves a slug can recognize the error Postgres raises when two saves
// race for the same one (isUniqueViolation, src/db/errors.ts).
export const POST_SLUG_UNIQUE = "post_translations_locale_slug_unique";

// Per-locale fields: one row per post and locale, and a slug is unique within
// its locale.
export const postTranslations = pgTable(
  "post_translations",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    excerpt: text("excerpt").notNull(),
    // Tiptap's JSON document. $type only types it in TypeScript: to Postgres it
    // is any JSON.
    content: jsonb("content").$type<RichTextDoc>().notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    // Minutes, computed with readingTime() whenever the content is saved.
    readingTime: integer("reading_time").notNull(),
    // Whether the translation is complete enough for the site, computed with
    // translationReadiness() whenever it is saved, as readingTime is. The
    // site only shows the ready translations of published posts: the rule
    // lives in TypeScript, and the queries only read its result.
    ready: boolean("ready").notNull().default(false),
    // When the translation first appeared on the site: its post was
    // published while it was ready, or it became ready while its post was
    // published. From then on its slug is in links that must keep working,
    // so it can no longer change.
    firstPublishedAt: timestamp("first_published_at", { withTimezone: true }),
    // When the translation was last saved. The editor sends back the one it
    // opened: if the row has another, someone saved in between (optimistic
    // concurrency, in savePostTranslation). Milliseconds (precision 3), as a
    // JavaScript Date holds: with Postgres' default microseconds, a date read
    // and sent back would never equal the stored one.
    updatedAt: timestamp("updated_at", { withTimezone: true, precision: 3 })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.locale] }),
    unique(POST_SLUG_UNIQUE).on(t.locale, t.slug),
  ],
);

// Many-to-many links. `position` keeps the order the editor chose: the first
// room labels the post on its card.
//
// The primary key starts with post_id, so it serves "the rooms of a post". The
// extra index serves "the posts in a room".
export const postRooms = pgTable(
  "post_rooms",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "restrict" }),
    position: smallint("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.roomId] }),
    index("post_rooms_room_id_idx").on(t.roomId),
  ],
);

export const postTags = pgTable(
  "post_tags",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "restrict" }),
    position: smallint("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.tagId] }), index("post_tags_tag_id_idx").on(t.tagId)],
);
