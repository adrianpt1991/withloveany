CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"active_season" "season_key" NOT NULL,
	"active_season_year" integer NOT NULL,
	"youtube_url" text,
	"instagram_url" text,
	"pinterest_url" text,
	"featured_video_id" text NOT NULL,
	"spanish_published" boolean NOT NULL,
	CONSTRAINT "site_settings_singleton" CHECK ("site_settings"."id" = 1)
);
