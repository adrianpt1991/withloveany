"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { FieldError } from "@/components/studio/field-error";
import { Button } from "@/components/studio/ui/button";
import { Textarea } from "@/components/studio/ui/textarea";
import type { PostStatus } from "@/lib/content/types";
import { NEW_POST_TITLE } from "@/lib/studio/draft";
import type { StudioImage } from "@/lib/studio/media-list";
import type { StudioPostTranslation } from "@/lib/studio/posts";
import { canEditContent, editorDocument } from "./extensions";
import { PreviewButton } from "./preview-button";
import { RichTextEditor } from "./rich-text-editor";
import { SaveStatus } from "./save-status";
import { useTranslationSaver } from "./use-translation-saver";

type PostEditorProps = {
  postId: string;
  // The article's status when the page was read.
  status: PostStatus;
  // Any of the article's translations: the editor works the same in each.
  // To switch to another, its parent renders it with a new key.
  translation: StudioPostTranslation;
  // The library images its text shows.
  images: StudioImage[];
  // The preview of this translation, on the site.
  previewHref: string;
};

// One translation of an article: its title, its excerpt and its text, saved
// by useTranslationSaver. A draft saves itself; a published or scheduled
// article has a button.
export function PostEditor({ postId, status, translation, images, previewHref }: PostEditorProps) {
  const t = useTranslations("Studio.posts.editor");
  // A new draft's placeholder title ("Untitled") shows as an empty field,
  // so Any does not have to delete it first.
  const [title, setTitle] = useState(translation.title === NEW_POST_TITLE ? "" : translation.title);
  const [excerpt, setExcerpt] = useState(translation.excerpt);
  // The text as the editor reports it, so that opening it is not a change.
  // A document the editor cannot open stays as it was read, and is sent
  // back unchanged with the title and the excerpt.
  const [content, setContent] = useState(() =>
    canEditContent(translation.content) ? editorDocument(translation.content) : translation.content,
  );
  const { indicator, fieldErrors, canRetry, canSave, conflict, requestSave } = useTranslationSaver({
    postId,
    locale: translation.locale,
    status,
    values: { title, excerpt, content },
    updatedAt: translation.updatedAt,
  });
  const excerptRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();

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
      {conflict && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{t("save.conflict")}</p>
          {/* A full reload: the page, and this editor, start again from
              what is saved. */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="self-start sm:self-auto"
          >
            {t("save.reload")}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {/* A textarea, not an input, so a long title wraps instead of
            scrolling. field-sizing-content makes it as tall as its text. */}
        <textarea
          value={title}
          // Pasted line breaks become spaces.
          onChange={(event) => setTitle(event.target.value.replace(/\s*\n\s*/g, " "))}
          onKeyDown={handleTitleKeyDown}
          readOnly={conflict}
          rows={1}
          lang={translation.locale}
          aria-label={t("titleLabel")}
          aria-invalid={fieldErrors.title ? true : undefined}
          aria-describedby={fieldErrors.title ? `${id}-title-error` : undefined}
          placeholder={t("titlePlaceholder")}
          className="field-sizing-content w-full resize-none border-b border-transparent bg-transparent pb-2 font-display text-4xl leading-[1.15] font-medium outline-none placeholder:text-muted-foreground focus-visible:border-input aria-invalid:border-destructive md:text-5xl"
        />
        <FieldError id={`${id}-title-error`} error={fieldErrors.title} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-excerpt`} className="text-sm font-medium">
          {t("excerptLabel")}
        </label>
        <Textarea
          id={`${id}-excerpt`}
          ref={excerptRef}
          value={excerpt}
          onChange={(event) => setExcerpt(event.target.value)}
          readOnly={conflict}
          rows={2}
          lang={translation.locale}
          aria-invalid={fieldErrors.excerpt ? true : undefined}
          aria-describedby={fieldErrors.excerpt ? `${id}-excerpt-error` : undefined}
          placeholder={t("excerptPlaceholder")}
        />
        <FieldError id={`${id}-excerpt-error`} error={fieldErrors.excerpt} />
      </div>

      <div className="flex flex-col gap-2">
        <RichTextEditor
          content={translation.content}
          lang={translation.locale}
          images={images}
          // A state setter never changes: the editor listens once.
          onChange={setContent}
          readOnly={conflict}
          toolbarEnd={
            <>
              <SaveStatus indicator={indicator} onRetry={canRetry ? requestSave : undefined} />
              <PreviewButton
                href={previewHref}
                postId={postId}
                status={status}
                indicator={indicator}
                requestSave={requestSave}
              />
              {/* A published or scheduled article is saved on purpose:
                  each save changes what readers see, or will see. */}
              {status !== "draft" && (
                <Button size="sm" disabled={!canSave} onClick={requestSave}>
                  {status === "published" ? (
                    <>
                      <span className="hidden sm:inline">{t("save.updatePublished")}</span>
                      <span className="sm:hidden">{t("save.update")}</span>
                    </>
                  ) : (
                    t("save.saveScheduled")
                  )}
                </Button>
              )}
            </>
          }
        />
        <FieldError id={`${id}-content-error`} error={fieldErrors.content} />
      </div>
    </div>
  );
}
