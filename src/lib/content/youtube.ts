// YouTube videos in an article's text. The document stores only the video's
// id (YoutubeNode in types.ts): the site builds the thumbnail's address and
// the player's from it.

// A video id: 11 letters, digits, "-" or "_".
export const YOUTUBE_VIDEO_ID = /^[\w-]{11}$/;

// The hosts of YouTube's addresses, and where each keeps the id.
const WATCH_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const SHORT_HOSTS = new Set(["youtu.be"]);
const EMBED_HOSTS = new Set(["youtube-nocookie.com", "www.youtube-nocookie.com"]);

// On youtube.com, the paths that end in the id: /shorts/ID, /embed/ID…
const ID_PATHS = new Set(["shorts", "embed", "live"]);

// The id of the video a YouTube address shows, or null when the text is not
// one. It takes what YouTube's Share button, the address bar and an embed
// code give:
// - youtube.com/watch?v=ID, with other parameters in any order;
// - youtu.be/ID?si=…;
// - youtube.com/shorts/ID, /embed/ID and /live/ID;
// - youtube-nocookie.com/embed/ID.
// With or without https://, and with the www. or m. hosts.
export function parseYoutubeUrl(input: string): string | null {
  const text = input.trim();
  const url = URL.parse(/^https?:\/\//i.test(text) ? text : `https://${text}`);

  // URL lowercases the host. A port is never in an address YouTube gives.
  if (url === null || !["http:", "https:"].includes(url.protocol) || url.port !== "") {
    return null;
  }

  const [first, second] = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;

  if (SHORT_HOSTS.has(url.hostname)) {
    id = first;
  } else if (WATCH_HOSTS.has(url.hostname)) {
    id = first === "watch" ? url.searchParams.get("v") : ID_PATHS.has(first) ? second : null;
  } else if (EMBED_HOSTS.has(url.hostname)) {
    id = first === "embed" ? second : null;
  }

  return id && YOUTUBE_VIDEO_ID.test(id) ? id : null;
}

// The video's thumbnail on YouTube's image server. "maxres" is 1280 pixels
// wide, but YouTube only makes it for videos uploaded in HD; "hq", 480
// pixels wide, exists for every video.
export function youtubeThumbnailUrl(videoId: string, quality: "maxres" | "hq"): string {
  return `https://i.ytimg.com/vi/${videoId}/${quality}default.jpg`;
}

// The video's page on YouTube.
export function youtubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
