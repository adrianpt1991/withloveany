import type { ReactNode } from "react";

// The highlighted word of a section title, in the script font. Pass it as a
// tag to t.rich: t.rich("title", { highlight }) for "The <highlight>journal</highlight>".
// Its size is relative to the heading, so it keeps the proportion on every
// screen. The small left margin keeps letters with a long left swash, like
// the "j" of "journal", clear of the word before.
export function highlight(chunks: ReactNode) {
  return (
    <span className="ml-[0.1em] font-script text-[1.4em] leading-none font-normal text-accent">
      {chunks}
    </span>
  );
}
