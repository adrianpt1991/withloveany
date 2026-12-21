import { Node, type NodeViewRenderer } from "@tiptap/core";
import { YOUTUBE_VIDEO_ID } from "@/lib/content/youtube";

type YoutubeVideoOptions = {
  // Draws the video in the editor: a React component, as for the image
  // (image-node.ts). The tests leave it out.
  nodeView: NodeViewRenderer | undefined;
};

// A YouTube video in the article's text: the model's YoutubeNode
// (src/lib/content/types.ts). A node of its own, not Tiptap's Youtube,
// which keeps the player's address and its size in the document and shows
// YouTube's player in the editor. This one keeps only the video's id: the
// site builds the rest (src/components/content/youtube-embed.tsx).
export const YoutubeVideo = Node.create<YoutubeVideoOptions>({
  name: "youtube",
  group: "block",
  // One piece, like an image: selected with a click, removed with Backspace.
  atom: true,
  selectable: true,

  addOptions() {
    return { nodeView: undefined };
  },

  addAttributes() {
    return {
      videoId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-video-id"),
        renderHTML: (attributes) => ({ "data-video-id": attributes.videoId }),
      },
    };
  },

  // Only a figure the editor wrote itself, with a valid id: a video copied
  // in this editor and pasted elsewhere in the text.
  parseHTML() {
    return [
      {
        tag: "figure[data-video-id]",
        getAttrs: (element) =>
          YOUTUBE_VIDEO_ID.test(element.getAttribute("data-video-id") ?? "") ? null : false,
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
