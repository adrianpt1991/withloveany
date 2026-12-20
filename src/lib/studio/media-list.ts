import type { Locale } from "next-intl";
import type { FocalPoint } from "@/lib/media/focal-point";
import { imageIdSchema } from "@/lib/validation/media";
import { MAX_QUERY_LENGTH } from "./post-list";

// The image library, /studio/media, and the image picker: what their URLs
// mean, and the shapes they show. Pure code, so the tests can run it and the
// browser can import it; the queries are in media.ts.

// Images per page, in the library and in the picker: four rows of six.
export const MEDIA_PAGE_SIZE = 24;

// "Cargar más" stops at 20 pages: past that, the search finds an image
// sooner than scrolling does.
export const MAX_MEDIA_SHOWN = 480;

// The picker never asks for a page this far down.
const MAX_PICKER_OFFSET = 10_000;

// An image as the studio shows it: in the library, the picker and an
// article's cover. altEs is null when the image has no Spanish text. Its
// focal point crops its thumbnails, as on the site.
export type StudioImage = FocalPoint & {
  id: number;
  url: string;
  width: number;
  height: number;
  altEn: string;
  altEs: string | null;
};

// Where an image appears. While it appears anywhere, it cannot be deleted.
export type ImageUsage =
  // The cover of an article, whatever its status.
  | { kind: "cover"; postId: string; title: string | null }
  // An image inside an article's text, in these languages.
  | { kind: "content"; postId: string; title: string | null; locales: Locale[] }
  // The photo of a room, on the home page and the room's page.
  | { kind: "room"; name: string };

// An image in the detail panel.
export type StudioImageDetail = StudioImage & {
  sizeBytes: number;
  mimeType: string;
  createdAt: Date;
  usages: ImageUsage[];
};

// One page of the picker, as /api/studio/media returns it.
export type PickerPage = {
  images: StudioImage[];
  // Whether there are more images after these.
  hasMore: boolean;
};

// What the library shows, as its URL says: ?q=vase&limit=48&image=12.
export type MediaListParams = {
  // Part of an alt text, in either language. undefined: no search.
  query?: string;
  // How many images are shown: a multiple of MEDIA_PAGE_SIZE.
  limit: number;
  // The image open in the detail panel. undefined: none.
  imageId?: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

// Reads the library's URL. As in parsePostListParams, unknown values
// (?limit=abc, ?image=-1) and repeated ones count as "not set": a
// hand-edited URL shows the first page, never an error.
export function parseMediaListParams(searchParams: SearchParams): MediaListParams {
  const { q, limit, image } = searchParams;
  const count = readWholeNumber(limit);

  return {
    query: readQuery(q),
    // Rounded up to whole pages, and capped.
    limit:
      count === undefined || count < 1
        ? MEDIA_PAGE_SIZE
        : Math.min(MAX_MEDIA_SHOWN, Math.ceil(count / MEDIA_PAGE_SIZE) * MEDIA_PAGE_SIZE),
    // The same rule as the Server Actions: an id Postgres can hold.
    imageId: imageIdSchema.safeParse(readWholeNumber(image)).data,
  };
}

// The URL of the library, without the values that are the default:
// /studio/media?q=vase, not /studio/media?q=vase&limit=24.
export function mediaListHref({ query, limit, imageId }: Partial<MediaListParams>): string {
  const search = new URLSearchParams();
  if (query) search.set("q", query);
  if (limit !== undefined && limit > MEDIA_PAGE_SIZE) search.set("limit", String(limit));
  if (imageId !== undefined) search.set("image", String(imageId));

  const queryString = search.toString();
  return queryString === "" ? "/studio/media" : `/studio/media?${queryString}`;
}

// What the picker asks /api/studio/media for: ?q=vase&offset=24.
export type PickerParams = {
  query?: string;
  // How many images to skip: those the picker already shows.
  offset: number;
};

// Reads the picker's request. Anything unknown means the first page of
// every image.
export function parsePickerParams(searchParams: URLSearchParams): PickerParams {
  const q = searchParams.getAll("q");
  const offset = readWholeNumber(searchParams.getAll("offset"));

  return {
    query: readQuery(q.length === 1 ? q[0] : undefined),
    offset: offset === undefined || offset > MAX_PICKER_OFFSET ? 0 : offset,
  };
}

// The URL the picker fetches.
export function pickerHref({ query, offset }: PickerParams): string {
  const search = new URLSearchParams();
  if (query) search.set("q", query);
  if (offset > 0) search.set("offset", String(offset));

  const queryString = search.toString();
  return queryString === "" ? "/api/studio/media" : `/api/studio/media?${queryString}`;
}

// An image's alt text in a language. English is always set; Spanish falls
// back to it, as on the site. A Record, so that adding a locale fails to
// compile until it has an entry here.
const ALT_IN: Record<Locale, (image: Pick<StudioImage, "altEn" | "altEs">) => string> = {
  en: (image) => image.altEn,
  es: (image) => image.altEs ?? image.altEn,
};

export function altIn(image: Pick<StudioImage, "altEn" | "altEs">, locale: Locale): string {
  return ALT_IN[locale](image);
}

// The name of an image's format, as people know it: "image/webp" is "WebP".
const FORMAT_NAMES: Record<string, string> = {
  "image/jpeg": "JPEG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

export function formatName(mimeType: string): string {
  return FORMAT_NAMES[mimeType] ?? mimeType;
}

// A search: trimmed, cut to MAX_QUERY_LENGTH, and undefined when blank or
// repeated, as in the list of articles.
function readQuery(value: string | string[] | undefined): string | undefined {
  const query = typeof value === "string" ? value.trim().slice(0, MAX_QUERY_LENGTH).trim() : "";
  return query === "" ? undefined : query;
}

// A number written with digits only, small enough to be exact, or
// undefined. A repeated parameter (an array) counts as not set.
function readWholeNumber(value: string | string[] | undefined): number | undefined {
  const text = Array.isArray(value) ? (value.length === 1 ? value[0] : undefined) : value;
  if (text === undefined || !/^\d+$/.test(text)) {
    return undefined;
  }
  const number = Number(text);
  return Number.isSafeInteger(number) ? number : undefined;
}
