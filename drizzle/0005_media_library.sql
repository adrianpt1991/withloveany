-- Hand-edited after drizzle-kit generate. As generated, ADD COLUMN … NOT NULL
-- without a default fails on a table that already has rows, as media does in
-- every database. So size_bytes, mime_type and alt_en are added as nullable,
-- filled in for the existing rows, and only then made NOT NULL. The resulting
-- schema is the one in meta/0005_snapshot.json.
ALTER TABLE "media" ADD COLUMN "pathname" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "size_bytes" integer;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "mime_type" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "alt_en" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "alt_es" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "focal_x" smallint DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "focal_y" smallint DEFAULT 50 NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "uploaded_by" uuid;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
-- The alt text moves out of media_translations, which stays, unused, until a
-- later migration drops it.
UPDATE "media" SET "alt_en" = t."alt"
FROM "media_translations" t
WHERE t."media_id" = "media"."id" AND t."locale" = 'en';--> statement-breakpoint
UPDATE "media" SET "alt_es" = t."alt"
FROM "media_translations" t
WHERE t."media_id" = "media"."id" AND t."locale" = 'es';--> statement-breakpoint
-- Until now nothing could be uploaded, so the only rows are the sample images
-- loaded by pnpm db:seed: JPEG files in public/images/sample/. Here are their
-- sizes in bytes, and the alt text of the two room photos, which had none (it
-- comes from the image nodes of the sample posts, as in the seed). A row not
-- listed keeps a null size, and SET NOT NULL below stops the migration.
UPDATE "media" SET
  "size_bytes" = v."size_bytes",
  "mime_type" = 'image/jpeg',
  "alt_en" = coalesce("media"."alt_en", v."alt_en"),
  "alt_es" = coalesce("media"."alt_es", v."alt_es")
FROM (
  VALUES
    ('/images/sample/autumn-living-room.jpg', 1251584, NULL::text, NULL::text),
    ('/images/sample/autumn-table-detail.jpg', 1014669, NULL, NULL),
    ('/images/sample/autumn-table-setting.jpg', 1452098, NULL, NULL),
    (
      '/images/sample/coffee-table-candles.jpg',
      1207206,
      'A glass table lamp with a linen shade on an oak side table, behind a coffee table with lit candles, dried hydrangeas and a ceramic pumpkin.',
      'Una lámpara de mesa de cristal con pantalla de lino sobre una mesita auxiliar de roble, detrás de una mesa de centro con velas encendidas, hortensias secas y una calabaza de cerámica.'
    ),
    ('/images/sample/dried-hydrangeas.jpg', 1015576, NULL, NULL),
    (
      '/images/sample/kitchen-corner.jpg',
      621854,
      'A ribbed white vase of autumn branches, a framed pear print and a candle warmer in front of a round wooden board.',
      NULL
    ),
    ('/images/sample/kitchen-counter-autumn.jpg', 1091920, NULL, NULL),
    ('/images/sample/side-table-lamp.jpg', 635865, NULL, NULL)
) AS v("url", "size_bytes", "alt_en", "alt_es")
WHERE "media"."url" = v."url";--> statement-breakpoint
ALTER TABLE "media" ALTER COLUMN "size_bytes" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ALTER COLUMN "mime_type" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ALTER COLUMN "alt_en" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_pathname_unique" UNIQUE("pathname");--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_alt_en_not_blank" CHECK (btrim("media"."alt_en") <> '');--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_alt_es_not_blank" CHECK ("media"."alt_es" is null or btrim("media"."alt_es") <> '');--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_focal_point_in_range" CHECK ("media"."focal_x" between 0 and 100 and "media"."focal_y" between 0 and 100);
