CREATE TABLE "season_themes" (
	"season" "season_key" PRIMARY KEY NOT NULL,
	"accent" text NOT NULL,
	"accent_soft" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
