import { RICH_TEXT_LIMITS } from "./rich-text";

// Which link addresses an article may hold. Pure code, shared by the editor
// (its link field and the Link extension), the Zod schema that checks what
// the studio saves, and the renderer, which draws no link it would reject.

// Any other protocol (javascript:, data:, file:…) could run code or open
// something unexpected when a reader clicks the link.
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

// A path on this site, such as "/journal/autumn-table". Browsers read "\" as
// "/" and drop tabs and line breaks, so "/\host" or "/\t/host" would become
// "//host": an address on another site, with the protocol of the page.
// That is why a path may hold no backslash, space or control character, and
// may not start with "//".
const INTERNAL_PATH = /^\/(?!\/)[^\s\\\p{Cc}]*$/u;

export function isInternalPath(href: string): boolean {
  return INTERNAL_PATH.test(href);
}

// Whether a link may point to this address: a path on this site, or a full
// URL with a safe protocol.
export function isSafeHref(href: string): boolean {
  if (href.length === 0 || href.length > RICH_TEXT_LIMITS.maxHrefLength) {
    return false;
  }

  if (isInternalPath(href)) {
    return true;
  }

  // URL.parse reads the address as the browser would: it ignores spaces
  // around it and capital letters in the protocol, so " JavaScript:…" is
  // still javascript:. Text without a protocol ("example.com") is not a URL.
  const url = URL.parse(href);
  if (url === null || !SAFE_PROTOCOLS.has(url.protocol)) {
    return false;
  }

  // "https://instagram.com@example.com" shows one site and opens another:
  // everything before the @ is a user name.
  return url.username === "" && url.password === "";
}

// An email address, such as "hello@withloveany.com": text, an @, and a
// domain with a dot, with no spaces, slashes or colons.
const EMAIL = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

// "https:", "mailto:"… at the start of the text.
const HAS_PROTOCOL = /^[a-z][a-z\d+.-]*:/i;

// What the link field turns the text Any types into, or null when it is not
// a valid link address. Paths on this site and full URLs stay as typed; an
// email address gets "mailto:", and a web address without a protocol gets
// "https://".
export function normalizeLinkInput(input: string): string | null {
  const text = input.trim();

  if (isInternalPath(text)) {
    return text;
  }
  // A path that is not a valid one: "//example.com", "/\example.com"…
  if (text.startsWith("/")) {
    return null;
  }

  // Before adding "https://", which would turn the address into a user name
  // (https://hello@withloveany.com).
  if (EMAIL.test(text)) {
    return `mailto:${text}`;
  }

  if (HAS_PROTOCOL.test(text)) {
    return isSafeHref(text) ? text : null;
  }

  // "instagram.com/withloveany". A host without a dot ("hello") is more
  // likely a typo than an address.
  const href = `https://${text}`;
  const url = URL.parse(href);
  if (url === null || !url.hostname.includes(".")) {
    return null;
  }

  return isSafeHref(href) ? href : null;
}
