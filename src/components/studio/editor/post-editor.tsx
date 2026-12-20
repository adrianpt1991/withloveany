"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { Textarea } from "@/components/studio/ui/textarea";
import { NEW_POST_TITLE } from "@/lib/studio/draft";
import type { StudioPostTranslation } from "@/lib/studio/posts";
import { RichTextEditor } from "./rich-text-editor";

type PostEditorProps = {
  // Any of the article's translations: the editor works the same in each.
  // To switch to another, its parent renders it with a new key.
  translation: StudioPostTranslation;
};

// One translation of an article: its title, its excerpt and its text.
// Nothing is saved yet: the next step adds saving.
export function PostEditor({ translation }: PostEditorProps) {
  const t = useTranslations("Studio.posts.editor");
  // A new draft's placeholder title ("Untitled") shows as an empty field,
  // so Any does not have to delete it first.
  const [title, setTitle] = useState(translation.title === NEW_POST_TITLE ? "" : translation.title);
  const [excerpt, setExcerpt] = useState(translation.excerpt);
  const excerptRef = useRef<HTMLTextAreaElement>(null);
  const excerptId = useId();

  // A title is one line: Enter moves on to the excerpt. Not while an input
  // method is composing a character (Japanese, Chinese…), where Enter
  // confirms it.
  function handleTitleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      excerptRef.current?.focus();
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* A textarea, not an input, so a long title wraps instead of
          scrolling. field-sizing-content makes it as tall as its text. */}
      <textarea
        value={title}
        // Pasted line breaks become spaces.
        onChange={(event) => setTitle(event.target.value.replace(/\s*\n\s*/g, " "))}
        onKeyDown={handleTitleKeyDown}
        rows={1}
        lang={translation.locale}
        aria-label={t("titleLabel")}
        placeholder={t("titlePlaceholder")}
        className="field-sizing-content w-full resize-none border-b border-transparent bg-transparent pb-2 font-display text-4xl leading-[1.15] font-medium outline-none placeholder:text-muted-foreground focus-visible:border-input md:text-5xl"
      />

      <div className="flex flex-col gap-2">
        <label htmlFor={excerptId} className="text-sm font-medium">
          {t("excerptLabel")}
        </label>
        <Textarea
          id={excerptId}
          ref={excerptRef}
          value={excerpt}
          onChange={(event) => setExcerpt(event.target.value)}
          rows={2}
          lang={translation.locale}
          placeholder={t("excerptPlaceholder")}
        />
      </div>

      <RichTextEditor content={translation.content} lang={translation.locale} />
    </div>
  );
}
