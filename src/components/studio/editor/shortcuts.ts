// The editor's keyboard shortcuts, as the toolbar's tooltips show them.
// "Mod" is Tiptap's name for the main modifier: ⌘ on a Mac, Ctrl elsewhere.
// Tiptap binds these keys itself (StarterKit's extensions, and LinkShortcut
// for the link); these lists only describe them.

// Modifiers first: ["Mod", "Shift", "Z"].
export type Shortcut = readonly string[];

export const SHORTCUTS = {
  undo: ["Mod", "Z"],
  redo: ["Mod", "Shift", "Z"],
  heading2: ["Mod", "Alt", "2"],
  heading3: ["Mod", "Alt", "3"],
  bold: ["Mod", "B"],
  italic: ["Mod", "I"],
  link: ["Mod", "K"],
  bulletList: ["Mod", "Shift", "8"],
  orderedList: ["Mod", "Shift", "7"],
  quote: ["Mod", "Shift", "B"],
} as const satisfies Record<string, Shortcut>;

// A Mac writes modifiers as symbols, in the order ⌥ ⇧ ⌘ and without
// separators (⇧⌘Z); other systems as words joined by "+" (Ctrl+Shift+Z).
const MAC_SYMBOLS: Record<string, string> = { Alt: "⌥", Shift: "⇧", Mod: "⌘" };
const MAC_ORDER = ["Alt", "Shift", "Mod"];
const OTHER_NAMES: Record<string, string> = { Mod: "Ctrl", Alt: "Alt", Shift: "Shift" };

export function formatShortcut(shortcut: Shortcut, isMac: boolean): string {
  if (isMac) {
    const modifiers = MAC_ORDER.filter((key) => shortcut.includes(key)).map(
      (key) => MAC_SYMBOLS[key],
    );
    const keys = shortcut.filter((key) => !(key in MAC_SYMBOLS));
    return [...modifiers, ...keys].join("");
  }

  return shortcut.map((key) => OTHER_NAMES[key] ?? key).join("+");
}

// Only in the browser: on the server there is no navigator, and the
// tooltips that call this only render in the browser, once hovered.
export function isApplePlatform(): boolean {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
}
