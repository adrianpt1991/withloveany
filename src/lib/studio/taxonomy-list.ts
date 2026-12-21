import type { Locale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { PostStatus } from "@/lib/content/types";
import {
  type MoveDirection,
  TERM_KINDS,
  type TermKind,
  termKeySchema,
  type TermTranslation,
} from "@/lib/validation/taxonomy";
import type { StudioImage } from "./media-list";

// The studio's taxonomy page, /studio/taxonomy: what its URL means, what it
// shows of each term, and how a term moves in its list. Pure code, so the
// tests can run it; the queries are in terms.ts.

// The side panel, if one is open: a new term, or the term with this key.
export type TaxonomyPanel = { mode: "new" } | { mode: "edit"; key: string };

// What the page shows, as its URL says: ?tab=categories&edit=tablescapes,
// or ?tab=tags&new=1.
export type TaxonomyParams = {
  kind: TermKind;
  panel?: TaxonomyPanel;
};

type SearchParams = Record<string, string | string[] | undefined>;

// Reads the page's URL. As in parsePostListParams, unknown and repeated
// values count as "not set": a hand-edited URL shows the rooms, never an
// error. A key that matches no term opens nothing (the page checks it).
export function parseTaxonomyParams(searchParams: SearchParams): TaxonomyParams {
  const { tab, edit } = searchParams;
  const kind = TERM_KINDS.find((value) => value === tab) ?? "rooms";

  const key = termKeySchema.safeParse(edit);
  if (key.success) {
    return { kind, panel: { mode: "edit", key: key.data } };
  }
  if (searchParams.new === "1") {
    return { kind, panel: { mode: "new" } };
  }
  return { kind };
}

// The page's URL, without the values that are the default:
// /studio/taxonomy?tab=tags, not /studio/taxonomy?tab=tags&new=0.
export function taxonomyHref({ kind = "rooms", panel }: Partial<TaxonomyParams>): string {
  const search = new URLSearchParams();
  if (kind !== "rooms") search.set("tab", kind);
  if (panel?.mode === "edit") search.set("edit", panel.key);
  if (panel?.mode === "new") search.set("new", "1");

  const queryString = search.toString();
  return queryString === "" ? "/studio/taxonomy" : `/studio/taxonomy?${queryString}`;
}

// A room, category or tag as the list shows it.
export type StudioTerm = {
  key: string;
  // Its name and slug in each language it has.
  translations: Partial<Record<Locale, TermTranslation>>;
  // The articles that use it, whatever their status.
  postCount: number;
};

// An article that uses a term, in the side panel.
export type TermUsage = {
  postId: string;
  // null: an article without a title yet.
  title: string | null;
  status: PostStatus;
};

// A term in the side panel, to edit it.
export type StudioTermDetail = StudioTerm & {
  // A room's photo. Always null for categories and tags.
  cover: StudioImage | null;
  // The articles that use it, most recently edited first.
  usages: TermUsage[];
  // A published article uses it: its pages are on the site in each language
  // it has, and links to them exist, so its slugs can no longer change.
  slugLocked: boolean;
};

// The name to show for a term in the studio: in the studio's language,
// otherwise in the site's default one, otherwise its key. `locale` says
// which, so the list can mark a name that is not in the studio's language.
export function termDisplayName(
  term: Pick<StudioTerm, "key" | "translations">,
  studioLocale: Locale,
): { name: string; locale: Locale | null } {
  for (const locale of [studioLocale, routing.defaultLocale]) {
    const translation = term.translations[locale];
    if (translation) {
      return { name: translation.name, locale };
    }
  }
  return { name: term.key, locale: null };
}

// The keys of a list in their new order once `key` moves one place up or
// down. null when it cannot: it is already first (up) or last (down), or it
// is not in the list.
export function moveKey(keys: string[], key: string, direction: MoveDirection): string[] | null {
  const from = keys.indexOf(key);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= keys.length) {
    return null;
  }

  const moved = [...keys];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
}
