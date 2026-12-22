import type { Locale } from "next-intl";

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

// A season's colors, as "#rrggbb". The main one is for text: labels, script
// words, links under the pointer. The soft one is a decoration.
export type SeasonTheme = { accent: string; accentSoft: string };

export type SeasonThemes = Record<Season, SeasonTheme>;

export const SOCIAL_PLATFORMS = ["youtube", "instagram", "pinterest"] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

// What only changes with the code.
export const siteConfig: {
  name: string;
  // The language of the /studio panel, whatever language the site is read
  // in. Any works in Spanish.
  studioLocale: Locale;
  // Where Any lives. Dates are stored in UTC and shown in this time zone, on
  // the site and in the studio. An IANA name, such as "Europe/Madrid".
  timeZone: string;
} = {
  name: "Withlove by Any",
  studioLocale: "es",
  timeZone: "Europe/Madrid",
};

// What Any changes from /studio/settings. The site reads it with
// getSiteSettings() (src/lib/site-settings.ts), never from here.
export type SiteSettings = {
  // The season featured across the site: its accent color, the home hero and
  // the Seasons link.
  activeSeason: Season;
  activeSeasonYear: number;
  // Shows the EN · ES switcher in the header and the mobile menu. Off until
  // there are articles in Spanish: until then, switching would mostly land
  // on an empty journal. Articles link to their translations either way.
  spanishPublished: boolean;
  // The YouTube video in the home page's video block: its id, the part after
  // "v=" in the video's URL.
  featuredVideoId: string;
  // null hides the link.
  social: Record<SocialPlatform, string | null>;
};

// Only the defaults: what the site shows until the settings are first saved
// in /studio/settings, as in a new database. Changing them here changes
// nothing once that row exists.
export const defaultSiteSettings: SiteSettings = {
  activeSeason: "autumn",
  activeSeasonYear: 2026,
  spanishPublished: false,
  featuredVideoId: "tBnpcFHDqdI",
  social: {
    youtube: "https://www.youtube.com/@withloveany",
    instagram: "https://www.instagram.com/withlovee.any/",
    pinterest: null,
  },
};

// The original colors of each season: what the site shows for a season without
// a row in season_themes. The only place in the code that has them; the site
// reads them with getSeasonThemes() (src/lib/season-themes.ts), never from
// here.
//
// Every accent must reach 4.5:1 on ivory and on linen, because small labels
// and links use it on both backgrounds.
export const defaultSeasonThemes: SeasonThemes = {
  spring: { accent: "#915551", accentSoft: "#8e9b84" },
  summer: { accent: "#4b687e", accentSoft: "#ede5da" },
  autumn: { accent: "#7a2232", accentSoft: "#b5694a" },
  winter: { accent: "#2f4a3a", accentSoft: "#b8955a" },
};

// The <title> of every page that sets its own: "%s" is the page's title.
// Search engines show it as the result's title, so the studio's preview of
// an article on Google uses it too.
export const titleTemplate = `%s · ${siteConfig.name}`;

export type SocialLink = { platform: SocialPlatform; url: string };

// The profiles with a URL, in display order.
export function socialLinks(social: SiteSettings["social"]): SocialLink[] {
  return SOCIAL_PLATFORMS.flatMap((platform) => {
    const url = social[platform];
    return url ? [{ platform, url }] : [];
  });
}
