-- Hand-edited after drizzle-kit generate: the UPDATE statements fill in the
-- new columns for the rows that already exist, before the CHECK constraint
-- that needs them. The resulting schema is the one in meta/0007_snapshot.json.
ALTER TABLE "post_translations" ADD COLUMN "ready" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "post_translations" ADD COLUMN "first_published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "first_published_at" timestamp with time zone;--> statement-breakpoint
-- Until now an article was only published by the seed, once: its first
-- publication is its publication.
UPDATE "posts" SET "first_published_at" = "published_at"
WHERE "status" = 'published';--> statement-breakpoint
-- The code computes "ready" with translationReadiness()
-- (src/lib/content/translation-readiness.ts) every time it saves a
-- translation. This is that rule written in SQL, once, for the rows saved
-- before the column existed: a title that is not the new draft's
-- placeholder, an excerpt, a slug that is not the provisional one, and a
-- block that is not an empty paragraph or heading. (Text made only of spaces
-- counts as text here; the next save recomputes it in TypeScript.)
UPDATE "post_translations" SET "ready" = (
  btrim("title") <> ''
  AND "title" <> 'Untitled'
  AND btrim("excerpt") <> ''
  AND "slug" !~ '^untitled-[0-9a-f]{8}$'
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements("content" -> 'content') AS block
    WHERE NOT (
      block ->> 'type' IN ('paragraph', 'heading')
      AND coalesce(block -> 'content', '[]'::jsonb) = '[]'::jsonb
    )
  )
);--> statement-breakpoint
-- Until now the site showed every translation of a published article, ready
-- or not: all of them have been public since the article was published.
UPDATE "post_translations" SET "first_published_at" = p."published_at"
FROM "posts" p
WHERE p."id" = "post_translations"."post_id" AND p."status" = 'published';--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_first_published_at_set" CHECK ("posts"."status" <> 'published' or "posts"."first_published_at" is not null);
