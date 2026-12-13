import { SEASONS, type Season } from "@/config/site";

// The journal filters, as stable keys (?room=kitchen), so a filtered URL
// works the same in every locale.
export type JournalFilters = {
  season?: Season;
  room?: string;
  category?: string;
};

type SearchParams = Record<string, string | string[] | undefined>;

type FilterKeys = {
  roomKeys: string[];
  categoryKeys: string[];
};

// Reads the filters from the URL. Unknown values (?season=foo) and repeated
// ones (?room=a&room=b, which arrive as an array) never match a key, so they
// count as "not set": a hand-edited URL shows more posts, never an error.
export function parseJournalFilters(
  searchParams: SearchParams,
  { roomKeys, categoryKeys }: FilterKeys,
): JournalFilters {
  return {
    season: SEASONS.find((season) => season === searchParams.season),
    room: roomKeys.find((key) => key === searchParams.room),
    category: categoryKeys.find((key) => key === searchParams.category),
  };
}

// The query of a journal URL, without the filters that are not set:
// { season: "autumn" } instead of { season: "autumn", room: undefined }.
export function journalQuery(filters: JournalFilters): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter((entry): entry is [string, string] => entry[1] !== undefined),
  );
}
