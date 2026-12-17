import { integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { localeEnum } from "./enums";

// The image library. Each file is registered once, by URL, and keeps its
// intrinsic size, as next/image needs it.
export const media = pgTable("media", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  url: text("url").notNull().unique(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Alt text per locale. It describes the image, so it is written once and used
// wherever the image appears as a cover.
export const mediaTranslations = pgTable(
  "media_translations",
  {
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    locale: localeEnum("locale").notNull(),
    alt: text("alt").notNull(),
  },
  (t) => [primaryKey({ columns: [t.mediaId, t.locale] })],
);
