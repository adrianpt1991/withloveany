export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

export const siteConfig: { name: string; activeSeason: Season } = {
  name: "Withlove by Any",
  activeSeason: "autumn",
};
