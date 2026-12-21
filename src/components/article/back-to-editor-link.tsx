"use client";

import type { MouseEvent, ReactNode } from "react";

type BackToEditorLinkProps = {
  // The article's page in the studio.
  href: string;
  className?: string;
  children: ReactNode;
};

// "Volver al editor", in the preview's banner. The editor opens the preview
// in a tab of its own, and its tab is still there, with the article open:
// this tab closes and the browser shows that one again. Opening the editor
// here instead would leave two editors of the same article, and the second
// to save would hit a conflict.
//
// A preview opened some other way (a reload keeps the opener; a pasted
// address does not) follows the link to the editor. So does a click with
// a modifier, which opens it in a new tab.
export function BackToEditorLink({ href, className, children }: BackToEditorLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    // window.opener is the editor's tab while it is open. A script may only
    // close a tab a script opened, as the editor did.
    if (window.opener && !window.opener.closed) {
      event.preventDefault();
      window.close();
    }
  }

  return (
    // A plain link, not next/link: the studio has its own root layout, so
    // the browser loads it as a new page anyway.
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
