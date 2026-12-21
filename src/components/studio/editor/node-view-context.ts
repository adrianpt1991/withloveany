"use client";

import type { Locale } from "next-intl";
import { createContext, useContext } from "react";
import type { StudioImage } from "@/lib/studio/media-list";

// What the node views (image-node-view.tsx, quote-node-view.tsx,
// youtube-node-view.tsx) need from the editor around them. Tiptap renders
// each view inside EditorContent, so a context the editor provides reaches
// them, as it reaches any other child.
type NodeViewContextValue = {
  // The library images the text shows, by id: those it had when the page
  // was read, and those inserted since. An id missing here is an image the
  // library no longer has.
  images: ReadonlyMap<number, StudioImage>;
  // Adds an image chosen in the picker, before it goes into the text.
  addImage: (image: StudioImage) => void;
  // The text cannot be changed: nor can its images, quotes and videos.
  readOnly: boolean;
  // The text's language: the alt texts, and the spelling check of captions
  // and attributions.
  lang: Locale;
};

export const NodeViewContext = createContext<NodeViewContextValue | null>(null);

export function useNodeViewContext(): NodeViewContextValue {
  const value = useContext(NodeViewContext);
  if (!value) {
    throw new Error("A node view must be inside the article editor.");
  }
  return value;
}
