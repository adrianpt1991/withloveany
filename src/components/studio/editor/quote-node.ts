import type { NodeViewRenderer } from "@tiptap/core";
import { Blockquote, type BlockquoteOptions } from "@tiptap/extension-blockquote";

type QuoteOptions = BlockquoteOptions & {
  // Draws the quote in the editor, with its attribution under it: a React
  // component, as for the image (image-node.ts). The tests leave it out.
  nodeView: NodeViewRenderer | undefined;
};

// The pull quote: the model's BlockquoteNode (src/lib/content/types.ts).
// Tiptap's Blockquote, extended: extend() keeps everything the original
// has (its commands, ⇧⌘B, "> " at the start of a line, how Backspace
// behaves at its edges) and changes only what is written here.
export const Quote = Blockquote.extend<QuoteOptions>({
  // Tiptap's quote takes any block: a heading, a list, an image. The
  // model's holds paragraphs only, as the site shows them.
  content: "paragraph+",

  addOptions() {
    return { ...this.parent!(), nodeView: undefined };
  },

  // Who said it: plain text, which the view edits in a field of its own.
  addAttributes() {
    return {
      attribution: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-attribution"),
        renderHTML: (attributes) =>
          attributes.attribution ? { "data-attribution": attributes.attribution } : {},
      },
    };
  },

  addNodeView() {
    return this.options.nodeView ?? null;
  },
});
