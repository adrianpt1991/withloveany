-- Hand-edited after drizzle-kit generate: the UPDATE statements number the
-- rooms and categories that already exist, so the site keeps showing them in
-- the order it did until now (ORDER BY id). Any database gets it, production
-- included, without running the seed. The resulting schema is the one in
-- meta/0008_snapshot.json.
ALTER TABLE "categories" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "rooms" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "categories" SET "sort_order" = numbered."position"
FROM (
  SELECT "id", row_number() OVER (ORDER BY "id") AS "position" FROM "categories"
) AS numbered
WHERE numbered."id" = "categories"."id";--> statement-breakpoint
UPDATE "rooms" SET "sort_order" = numbered."position"
FROM (
  SELECT "id", row_number() OVER (ORDER BY "id") AS "position" FROM "rooms"
) AS numbered
WHERE numbered."id" = "rooms"."id";
