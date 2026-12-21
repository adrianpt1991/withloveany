import { Node, type NodeViewRenderer } from "@tiptap/core";
import { IMAGE_SIZES, type ImageSize } from "@/lib/content/rich-text";

type ContentImageOptions = {
  // Draws the image in the editor: a React component, which the editor
  // component gives (ReactNodeViewRenderer). Without one, as in the tests,
  // the node has no view of its own; its schema is the same.
  nodeView: NodeViewRenderer | undefined;
};

// An image of the library in the article's text: the model's ImageNode
// (src/lib/content/types.ts). A Tiptap extension of its own, not Tiptap's
// Image, which keeps the file's address and its alt text in the document.
//
// A Node extension describes a node type for the editor's schema: its name,
// where it can go (group), what it holds, its attributes, and how it is
// written to HTML and read back from it, which copy and paste use.
export const ContentImage = Node.create<ContentImageOptions>({
  name: "image",
  // A block, wherever a paragraph can go: the document's top level only,
  // since list items and quotes take paragraphs and lists.
  group: "block",
  // One piece: the cursor never goes inside it. Its caption is an
  // attribute, edited in a field of the node's view.
  atom: true,
  selectable: true,

  addOptions() {
    return { nodeView: undefined };
  },

  // What the document stores for each image. The view reads them and
  // changes them (updateAttributes).
  addAttributes() {
    return {
      mediaId: {
        default: null,
        parseHTML: (element) => Number(element.getAttribute("data-media-id")),
        renderHTML: (attributes) => ({ "data-media-id": attributes.mediaId }),
      },
      caption: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-caption"),
        renderHTML: (attributes) =>
          attributes.caption ? { "data-caption": attributes.caption } : {},
      },
      size: {
        default: "normal" satisfies ImageSize,
        parseHTML: (element) => {
          const size = element.getAttribute("data-size");
          return IMAGE_SIZES.find((known) => known === size) ?? "normal";
        },
        renderHTML: (attributes) => ({ "data-size": attributes.size }),
      },
    };
  },

  // Only a figure the editor wrote itself, with a valid id, is read back as
  // an image: one copied in this editor and pasted elsewhere in the text.
  // An <img> pasted from another website has no id in the library, so it is
  // left out.
  parseHTML() {
    return [
      {
        tag: "figure[data-media-id]",
        getAttrs: (element) => {
          const id = Number(element.getAttribute("data-media-id"));
          return Number.isInteger(id) && id > 0 ? null : false;
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ["figure", HTMLAttributes];
  },

  addNodeView() {
    return this.options.nodeView ?? null;
  },
});
