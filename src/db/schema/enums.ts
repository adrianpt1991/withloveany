import { pgEnum } from "drizzle-orm/pg-core";
import { SEASONS } from "@/config/site";
import { routing } from "@/i18n/routing";
import { ROLES } from "@/lib/auth/roles";
import { POST_STATUSES } from "@/lib/content/types";

// Postgres enums built from the app's own lists, so each list is defined once.
// Adding a value later takes a migration (ALTER TYPE … ADD VALUE).

export const localeEnum = pgEnum("locale", routing.locales);

// Postgres sorts enum values in declaration order: ORDER BY key gives the
// seasons in calendar order.
export const seasonKeyEnum = pgEnum("season_key", SEASONS);

// The same values as Post["type"] in src/lib/content/types.ts. Only articles
// for now: the column leaves room for future formats.
export const postTypeEnum = pgEnum("post_type", ["article"]);
export const postStatusEnum = pgEnum("post_status", POST_STATUSES);

// The role of a user (src/lib/auth/roles.ts). Named user_role so that it is
// not mistaken for a Postgres role.
export const roleEnum = pgEnum("user_role", ROLES);
