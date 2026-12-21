"use client";

import { NodeViewContent, type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { QUOTE_ATTRIBUTION_MAX_LENGTH } from "@/lib/content/rich-text";
import { NodeTextField } from "./node-text-field";
import { useNodeViewContext } from "./node-view-context";

// A pull quote, as the editor shows it: as on the site (PullQuote in
// src/components/content/rich-text.tsx), between brass lines, with its
// attribution under it.
//
// Unlike the image's view, this one has text inside: NodeViewContent marks
// where. ProseMirror puts the quote's paragraphs there and edits them as
// any other text, with the cursor, Enter and Cmd+Z. The rest of the view,
// the attribution's field, is the view's own: ProseMirror leaves it alone.
export function QuoteNodeView({ node, updateAttributes }: NodeViewProps) {
  const t = useTranslations("Studio.posts.editor.quote");
  const { readOnly, lang } = useNodeViewContext();
  // Tiptap types attributes loosely: the schema (quote-node.ts) sets them.
  const attribution = (node.attrs.attribution as string | null) ?? "";

  return (
    <NodeViewWrapper as="figure" className="my-12 border-y border-brass px-4 py-8 text-center">
      {/* The quotation marks come from CSS, as on the site: «…» in a
          Spanish text. <"blockquote">: NodeViewContent takes its element's
          type from here, not from `as`. */}
      <NodeViewContent<"blockquote">
        as="blockquote"
        className="font-display text-2xl leading-[1.4] italic md:text-[2rem] [&_p:first-child]:before:content-[open-quote] [&_p:last-child]:after:content-[close-quote]"
      />
      {/* Outside the editable text: a click here does not place the
          cursor in the quote. */}
      <div contentEditable={false}>
        <NodeTextField
          value={attribution}
          onChange={(value) => updateAttributes({ attribution: value })}
          maxLength={QUOTE_ATTRIBUTION_MAX_LENGTH}
          readOnly={readOnly}
          lang={lang}
          label={t("attributionLabel")}
          placeholder={t("attributionPlaceholder")}
          className={eyebrowStyles("muted", "mt-5 pb-1")}
        />
      </div>
    </NodeViewWrapper>
  );
}
