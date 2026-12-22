import { integer, pgTable, primaryKey, text, unique } from "drizzle-orm/pg-core";
import { localeEnum, seasonKeyEnum } from "./enums";
import { media } from "./media";

// Taxonomy terms: seasons, rooms, categories and tags. Each term has a stable
// `key`, used by the code, and a name and a slug per locale in its
// translations table.
//
// Translations: one row per term and locale (the primary key), and a slug is
// unique within its locale. They are deleted with their term.
//
// Seasons are fixed in the code; rooms, categories and tags are edited from
// /studio/taxonomy. The constraint names below are the ones Drizzle gave them
// in the migrations, so the Server Actions that save a term can recognize the
// error Postgres raises when two saves race for the same key or slug
// (isUniqueViolation, src/db/errors.ts).
export const ROOM_KEY_UNIQUE = "rooms_key_unique";
export const ROOM_SLUG_UNIQUE = "room_translations_locale_slug_unique";
export const CATEGORY_KEY_UNIQUE = "categories_key_unique";
export const CATEGORY_SLUG_UNIQUE = "category_translations_locale_slug_unique";
export const TAG_KEY_UNIQUE = "tags_key_unique";
export const TAG_SLUG_UNIQUE = "tag_translations_locale_slug_unique";

export const seasons = pgTable("seasons", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  // Fixed values: the code depends on them. Each season's colors are in
  // defaultSeasonThemes (src/config/site.ts) and season_themes.
  key: seasonKeyEnum("key").notNull().unique(),
});

export const seasonTranslations = pgTable(
  "season_translations",
  {
    seasonId: integer("season_id")
      .notNull()
      .references(() => seasons.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (t) => [primaryKey({ columns: [t.seasonId, t.locale] }), unique().on(t.locale, t.slug)],
);

export const rooms = pgTable("rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(ROOM_KEY_UNIQUE),
  // The room's tile on the home page. null shows an empty frame, and deleting
  // the image brings that frame back.
  coverMediaId: integer("cover_media_id").references(() => media.id, { onDelete: "set null" }),
  // The order of the site's lists of rooms, from 1, chosen in the studio.
  // Not unique: moving a room renumbers the whole list, and the id breaks any
  // tie (ORDER BY sort_order, id).
  sortOrder: integer("sort_order").notNull().default(0),
});

export const roomTranslations = pgTable(
  "room_translations",
  {
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.roomId, t.locale] }),
    unique(ROOM_SLUG_UNIQUE).on(t.locale, t.slug),
  ],
);

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(CATEGORY_KEY_UNIQUE),
  // As for rooms.
  sortOrder: integer("sort_order").notNull().default(0),
});

export const categoryTranslations = pgTable(
  "category_translations",
  {
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.categoryId, t.locale] }),
    unique(CATEGORY_SLUG_UNIQUE).on(t.locale, t.slug),
  ],
);

// No sort order: tags are listed alphabetically.
export const tags = pgTable("tags", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(TAG_KEY_UNIQUE),
});

export const tagTranslations = pgTable(
  "tag_translations",
  {
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.tagId, t.locale] }),
    unique(TAG_SLUG_UNIQUE).on(t.locale, t.slug),
  ],
);
