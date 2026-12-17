import { integer, pgTable, primaryKey, text, unique } from "drizzle-orm/pg-core";
import { localeEnum, seasonKeyEnum } from "./enums";
import { media } from "./media";

// Taxonomy terms: seasons, rooms, categories and tags. Each term has a stable
// `key`, used by the code, and a name and a slug per locale in its
// translations table.
//
// Translations: one row per term and locale (the primary key), and a slug is
// unique within its locale. They are deleted with their term.

export const seasons = pgTable("seasons", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  // Fixed values: each season has its own accent color in globals.css.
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
  key: text("key").notNull().unique(),
  // The room's tile on the home page. null shows an empty frame, and deleting
  // the image brings that frame back.
  coverMediaId: integer("cover_media_id").references(() => media.id, { onDelete: "set null" }),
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
  (t) => [primaryKey({ columns: [t.roomId, t.locale] }), unique().on(t.locale, t.slug)],
);

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(),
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
  (t) => [primaryKey({ columns: [t.categoryId, t.locale] }), unique().on(t.locale, t.slug)],
);

export const tags = pgTable("tags", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(),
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
  (t) => [primaryKey({ columns: [t.tagId, t.locale] }), unique().on(t.locale, t.slug)],
);
