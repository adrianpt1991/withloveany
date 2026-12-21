import * as z from "zod";
import { SEASONS, SOCIAL_PLATFORMS, type SiteSettings, type SocialPlatform } from "@/config/site";
import { parseYoutubeUrl, youtubeWatchUrl } from "@/lib/content/youtube";
import { toValidationError, type ValidationError } from "./errors";

// The site settings form (/studio/settings) and its Server Action,
// saveSiteSettings: what the browser sends, how it is checked, and the
// settings it becomes.

export const SEASON_YEAR_MIN = 2000;
export const SEASON_YEAR_MAX = 2100;

// The form's fields as the browser sends them. The page fills the form with
// the saved settings in this shape, and the action sends back what it
// received in it.
export type SiteSettingsValues = {
  activeSeason: string;
  activeSeasonYear: string;
  youtubeUrl: string;
  instagramUrl: string;
  pinterestUrl: string;
  // An address of the video, as pasted: the action keeps only its id.
  featuredVideoUrl: string;
  spanishPublished: boolean;
};

export type SiteSettingsField = keyof SiteSettingsValues;

// The field of each platform's link.
export const SOCIAL_FIELDS = {
  youtube: "youtubeUrl",
  instagram: "instagramUrl",
  pinterest: "pinterestUrl",
} as const satisfies Record<SocialPlatform, SiteSettingsField>;

// One error per field, shown next to it.
export type SiteSettingsErrors = Partial<Record<SiteSettingsField, ValidationError>>;

export function readSiteSettingsForm(formData: FormData): SiteSettingsValues {
  const text = (name: SiteSettingsField) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };

  return {
    activeSeason: text("activeSeason"),
    activeSeasonYear: text("activeSeasonYear"),
    youtubeUrl: text("youtubeUrl"),
    instagramUrl: text("instagramUrl"),
    pinterestUrl: text("pinterestUrl"),
    featuredVideoUrl: text("featuredVideoUrl"),
    // A checkbox is only sent when checked.
    spanishPublished: formData.has("spanishPublished"),
  };
}

// The settings in the form's shape: what the page fills the form with.
export function siteSettingsValues(settings: SiteSettings): SiteSettingsValues {
  return {
    activeSeason: settings.activeSeason,
    activeSeasonYear: String(settings.activeSeasonYear),
    youtubeUrl: settings.social.youtube ?? "",
    instagramUrl: settings.social.instagram ?? "",
    pinterestUrl: settings.social.pinterest ?? "",
    featuredVideoUrl: youtubeWatchUrl(settings.featuredVideoId),
    spanishPublished: settings.spanishPublished,
  };
}

// The hosts of each platform's profile pages. Pinterest gives each country
// a subdomain (es.pinterest.com), and its Share button uses it.
const PROFILE_HOSTS: Record<SocialPlatform, (host: string) => boolean> = {
  youtube: (host) => ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host),
  instagram: (host) => ["instagram.com", "www.instagram.com"].includes(host),
  pinterest: (host) => host === "pinterest.com" || host.endsWith(".pinterest.com"),
};

// A link to Any's profile on `platform`, or "" for none (null). It must be
// a full https address, on the platform's site, and with a path: the
// profile, not the platform's home page.
function profileUrlSchema(platform: SocialPlatform) {
  return z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (value === "") {
        return null;
      }

      const url = URL.parse(value);
      if (url === null || url.protocol !== "https:" || url.port !== "" || url.username !== "") {
        ctx.addIssue({ code: "custom", message: "urlInvalid" });
        return z.NEVER;
      }
      if (!PROFILE_HOSTS[platform](url.hostname) || url.pathname === "/") {
        ctx.addIssue({ code: "custom", message: "urlWrongSite" });
        return z.NEVER;
      }
      // As the URL parser writes it: the host in lowercase.
      return url.href;
    });
}

export const siteSettingsSchema = z
  .object({
    activeSeason: z.enum(SEASONS, "invalidOption"),
    activeSeasonYear: z
      .string()
      .trim()
      .regex(/^\d+$/, "yearInvalid")
      .transform(Number)
      .pipe(z.number().min(SEASON_YEAR_MIN, "yearInvalid").max(SEASON_YEAR_MAX, "yearInvalid")),
    youtubeUrl: profileUrlSchema("youtube"),
    instagramUrl: profileUrlSchema("instagram"),
    pinterestUrl: profileUrlSchema("pinterest"),
    // Any address YouTube gives (parseYoutubeUrl), to keep only the id.
    featuredVideoUrl: z.string().transform((value, ctx) => {
      const videoId = parseYoutubeUrl(value);
      if (videoId === null) {
        ctx.addIssue({ code: "custom", message: "videoUrlInvalid" });
        return z.NEVER;
      }
      return videoId;
    }),
    spanishPublished: z.boolean(),
  })
  .transform((values): SiteSettings => ({
    activeSeason: values.activeSeason,
    activeSeasonYear: values.activeSeasonYear,
    spanishPublished: values.spanishPublished,
    featuredVideoId: values.featuredVideoUrl,
    social: {
      youtube: values.youtubeUrl,
      instagram: values.instagramUrl,
      pinterest: values.pinterestUrl,
    },
  }));

const FIELDS: SiteSettingsField[] = [
  "activeSeason",
  "activeSeasonYear",
  ...SOCIAL_PLATFORMS.map((platform) => SOCIAL_FIELDS[platform]),
  "featuredVideoUrl",
  "spanishPublished",
];

// The first error of each field that has one.
export function siteSettingsErrors(error: z.ZodError): SiteSettingsErrors {
  const { fieldErrors } = z.flattenError(error) as {
    fieldErrors: Partial<Record<string, string[]>>;
  };
  const errors: SiteSettingsErrors = {};
  for (const field of FIELDS) {
    const message = fieldErrors[field]?.[0];
    if (message !== undefined) {
      errors[field] = toValidationError(message);
    }
  }
  return errors;
}
