import type { Locale } from "next-intl";

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

export const SOCIAL_PLATFORMS = ["youtube", "instagram", "pinterest"] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const siteConfig: {
  name: string;
  // The season featured across the site: its accent color, the home hero and
  // the Seasons link. Change both fields together, e.g. "winter" and 2027.
  activeSeason: Season;
  activeSeasonYear: number;
  // Shows the EN · ES switcher in the header and the mobile menu. Keep it off
  // until there are articles in Spanish: until then, switching would mostly
  // land on an empty journal. Articles link to their translations either way.
  spanishPublished: boolean;
  // The language of the /studio panel, whatever language the site is read
  // in. Any works in Spanish.
  studioLocale: Locale;
  // Where Any lives. Dates are stored in UTC and shown in this time zone, on
  // the site and in the studio. An IANA name, such as "Europe/Madrid".
  timeZone: string;
  // The YouTube video in the home page's video block. Update it with each
  // new video: it is the part after "v=" in the video's URL.
  latestVideoId: string;
  // An empty URL hides the link.
  social: Record<SocialPlatform, string>;
} = {
  name: "Withlove by Any",
  activeSeason: "autumn",
  activeSeasonYear: 2026,
  spanishPublished: false,
  studioLocale: "es",
  timeZone: "Europe/Madrid",
  latestVideoId: "tBnpcFHDqdI",
  social: {
    youtube: "https://www.youtube.com/@withloveany",
    instagram: "https://www.instagram.com/withlovee.any/",
    pinterest: "",
  },
};

// The <title> of every page that sets its own: "%s" is the page's title.
// Search engines show it as the result's title, so the studio's preview of
// an article on Google uses it too.
export const titleTemplate = `%s · ${siteConfig.name}`;

// The platforms with a URL, in display order.
export const activeSocialPlatforms = SOCIAL_PLATFORMS.filter(
  (platform) => siteConfig.social[platform] !== "",
);
