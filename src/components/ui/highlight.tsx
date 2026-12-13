import type { ReactNode } from "react";

// Its size is relative to the heading, so it keeps the proportion on every
// screen. The small left margin keeps letters with a long left swash, like
// the "j" of "journal", clear of the word before.
const highlightStyles = "ml-[0.1em] font-script text-[1.4em] leading-none font-normal";

// The highlighted word of a section title, in the script font. Pass it as a
// tag to t.rich: t.rich("title", { highlight }) for "The <highlight>journal</highlight>".
export function highlight(chunks: ReactNode) {
  return <span className={`${highlightStyles} text-accent`}>{chunks}</span>;
}

// The same word on a dark section, where the seasonal accent is too dark to
// read: t.rich("title", { highlight: highlightOnDark }).
export function highlightOnDark(chunks: ReactNode) {
  return <span className={`${highlightStyles} text-brass-light`}>{chunks}</span>;
}
