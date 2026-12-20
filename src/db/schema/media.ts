import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { localeEnum } from "./enums";

// The image library. The file itself lives in Vercel Blob; this row holds what
// the site needs to know about it without downloading it: where it is, its
// intrinsic size (next/image needs it), its weight and type, its alt text and
// its focal point. Posts and rooms point to a row, never to a file.
//
// The sample images are the exception: they are static files in /public, and
// their rows have no pathname.
export const media = pgTable(
  "media",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    // Public URL, e.g. "https://<store>.public.blob.vercel-storage.com/media/…",
    // or "/images/sample/…" for a sample image.
    url: text("url").notNull().unique(),
    // The file's path in the Blob store, e.g. "media/vase-x8Kq2.webp". null for
    // the sample images, which are not in Blob: deleting their row leaves the
    // file alone.
    pathname: text("pathname").unique(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    // E.g. "image/webp".
    mimeType: text("mime_type").notNull(),
    // Alt text. It describes the image, so it is written once and used wherever
    // the image appears. English is required; Spanish falls back to it. A
    // missing alt is null, never an empty string (see the CHECKs below).
    altEn: text("alt_en").notNull(),
    altEs: text("alt_es"),
    // The point that crops keep in view, as a percentage of the width and of
    // the height from the top left corner (object-position). 50/50 is the
    // center.
    focalX: smallint("focal_x").notNull().default(50),
    focalY: smallint("focal_y").notNull().default(50),
    // null for the sample images, and once the uploader's account is deleted:
    // the image stays.
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // Set by Drizzle on every update made through it, not by a database trigger.
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check("media_alt_en_not_blank", sql`btrim(${t.altEn}) <> ''`),
    check("media_alt_es_not_blank", sql`${t.altEs} is null or btrim(${t.altEs}) <> ''`),
    check(
      "media_focal_point_in_range",
      sql`${t.focalX} between 0 and 100 and ${t.focalY} between 0 and 100`,
    ),
  ],
);

// Deprecated: replaced by media.alt_en and media.alt_es (migration 0005), and
// no longer read or written. It stays for one deployment, because production
// migrates while the previous version, which still reads it, serves visitors.
// Drop it in a later migration, once this version is live.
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
