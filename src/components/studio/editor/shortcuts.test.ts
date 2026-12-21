import { describe, expect, it } from "vitest";
import { formatShortcut, SHORTCUTS } from "./shortcuts";

describe("formatShortcut", () => {
  it.each([
    [SHORTCUTS.bold, "⌘B"],
    [SHORTCUTS.redo, "⇧⌘Z"],
    [SHORTCUTS.heading2, "⌥⌘2"],
    [SHORTCUTS.bulletList, "⇧⌘8"],
  ])("writes %j as %j on a Mac", (shortcut, text) => {
    expect(formatShortcut(shortcut, true)).toBe(text);
  });

  it.each([
    [SHORTCUTS.bold, "Ctrl+B"],
    [SHORTCUTS.redo, "Ctrl+Shift+Z"],
    [SHORTCUTS.heading2, "Ctrl+Alt+2"],
  ])("writes %j as %j elsewhere", (shortcut, text) => {
    expect(formatShortcut(shortcut, false)).toBe(text);
  });
});
