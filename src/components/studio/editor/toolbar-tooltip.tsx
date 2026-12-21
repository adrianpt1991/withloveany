"use client";

import type { ReactElement, ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/studio/ui/tooltip";
import { formatShortcut, isApplePlatform, type Shortcut } from "./shortcuts";

type ToolbarTooltipProps = {
  // The button's name: read by screen readers, and shown in the tooltip.
  label: string;
  // None for a button without one, such as "Imagen".
  shortcut?: Shortcut;
  // The button itself: a Toggle, a Button or a popover's trigger. The
  // tooltip's trigger renders as that element (Base UI's render prop), so
  // there is a single <button> with the props of both.
  render: ReactElement;
  // Its icon.
  children: ReactNode;
};

// A toolbar button with a tooltip: its name and its keyboard shortcut, if
// it has one.
// Tooltips only show with a mouse or the keyboard's focus; on touch screens
// Base UI leaves them out.
export function ToolbarTooltip({ label, shortcut, render, children }: ToolbarTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={render} aria-label={label}>
        {children}
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut && <ShortcutHint shortcut={shortcut} />}
      </TooltipContent>
    </Tooltip>
  );
}

// "⌘B" on a Mac, "Ctrl+B" elsewhere. It only renders while its tooltip is
// open, which only happens in the browser: it can read navigator without
// the server and the browser rendering different HTML.
function ShortcutHint({ shortcut }: { shortcut: Shortcut }) {
  return (
    <kbd className="font-sans text-background/70">
      {formatShortcut(shortcut, isApplePlatform())}
    </kbd>
  );
}
