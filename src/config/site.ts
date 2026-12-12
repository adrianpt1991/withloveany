export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

export const SOCIAL_PLATFORMS = ["youtube", "instagram", "pinterest"] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const siteConfig: {
  name: string;
  activeSeason: Season;
  // An empty URL hides the link.
  social: Record<SocialPlatform, string>;
} = {
  name: "Withlove by Any",
  activeSeason: "autumn",
  social: {
    youtube: "https://www.youtube.com/@withloveany",
    instagram: "https://www.instagram.com/withlovee.any/",
    pinterest: "",
  },
};

// The platforms with a URL, in display order.
export const activeSocialPlatforms = SOCIAL_PLATFORMS.filter(
  (platform) => siteConfig.social[platform] !== "",
);
