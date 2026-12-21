// The writing area's typography: close to the article on the site
// (src/components/content/rich-text.tsx), so Any writes what readers will
// see. Same column, Source Serif 4 at the same size and line height, and
// Cormorant headings. The preview (step 3.15) shows the real page.
//
// The studio's stylesheet imports the site's, so the fonts and colors are
// there; its @layer base sets a sans-serif body and plain headings for the
// panel. These are utilities, which win over that layer. They select
// descendants ([&_h2]…) because Tiptap writes the elements: the editor only
// sets the classes of their container, the editable area.
export const editorContentStyles = [
  // The column, room to click below the last line, and no focus outline:
  // the caret shows where the focus is.
  "mx-auto min-h-80 max-w-160 pb-24 outline-none",
  "font-serif text-[1.0625rem] leading-[1.75] md:text-[1.1875rem]",
  "[&>*:first-child]:mt-0",
  "[&_p]:mt-6 [&_li>p:first-child]:mt-0",
  // The site's headings get their font from globals.css; here it is set.
  "[&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-[1.75rem] [&_h2]:leading-[1.15] [&_h2]:font-medium md:[&_h2]:text-4xl",
  "[&_h3]:mt-10 [&_h3]:font-display [&_h3]:text-2xl [&_h3]:leading-[1.15] [&_h3]:font-medium md:[&_h3]:text-[1.75rem]",
  "[&_ol]:mt-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:mt-6 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_li]:pl-1 [&_li]:marker:text-oak [&_li+li]:mt-3",
  "[&_a]:underline [&_a]:decoration-brass [&_a]:underline-offset-4",
  // A quote's paragraphs follow each other without a gap, as on the site.
  // "blockquote p" is more specific than "p" above, so it wins. The rest of
  // the quote's look is its view's (quote-node-view.tsx).
  "[&_blockquote_p]:mt-0",
  // The divider: the site's Divider, short and brass. 1 px is hard to
  // click, so it is taller, with its color only in its middle line
  // (bg-clip-content). Selected with a click, it shows a ring.
  "[&_hr]:mx-auto [&_hr]:my-9 [&_hr]:box-content [&_hr]:h-px [&_hr]:w-16 [&_hr]:cursor-pointer [&_hr]:border-0 [&_hr]:bg-brass [&_hr]:bg-clip-content [&_hr]:py-3",
  "[&_hr.ProseMirror-selectednode]:rounded-sm [&_hr.ProseMirror-selectednode]:ring-3 [&_hr.ProseMirror-selectednode]:ring-ring",
  // The placeholder, while the document is empty: Tiptap's Placeholder
  // extension puts its text in data-placeholder on the empty paragraph.
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
].join(" ");
