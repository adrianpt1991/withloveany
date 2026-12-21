"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { FieldError } from "@/components/studio/field-error";
import { type TabLanguage, TranslationTabs } from "@/components/studio/posts/translation-tabs";
import { Button } from "@/components/studio/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/studio/ui/card";
import { Textarea } from "@/components/studio/ui/textarea";
import { slugify } from "@/lib/content/slugify";
import { translationReadiness } from "@/lib/content/translation-readiness";
import type { PostStatus } from "@/lib/content/types";
import { isProvisionalSlug, NEW_POST_TITLE, provisionalSlug } from "@/lib/studio/draft";
import type { StudioImage } from "@/lib/studio/media-list";
import type { StudioPostTranslation } from "@/lib/studio/posts";
import {
  SEO_DESCRIPTION_RECOMMENDED_LENGTH,
  SEO_TITLE_RECOMMENDED_LENGTH,
} from "@/lib/validation/post";
import { SLUG_MIN_LENGTH } from "@/lib/validation/slug";
import { useProvideEditorSave } from "./editor-save-context";
import { canEditContent, editorDocument } from "./extensions";
import { PreviewButton } from "./preview-button";
import { RichTextEditor } from "./rich-text-editor";
import { SaveStatus } from "./save-status";
import { SearchPreview } from "./search-preview";
import { SeoField } from "./seo-field";
import { SlugField } from "./slug-field";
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
  // The article's languages, for the tabs above the editor. The one being
  // edited shows whether what is on screen is ready, as Any types.
  languages: TabLanguage[];
  // Next to the tabs, such as "Eliminar versión".
  tabActions?: ReactNode;
  // For the slug's field and the Google preview: the site's origin, and
  // the journal's path in this translation's language (/journal,
  // /es/journal).
  siteUrl: string;
  journalPath: string;
};

// One translation of an article, under the language tabs: its title, its
// excerpt, its text, and its address and texts for search engines, saved
// by useTranslationSaver. A draft saves itself; a published or scheduled
// article has a button.
export function PostEditor({
  postId,
  status,
  translation,
  images,
  previewHref,
  languages,
  tabActions,
  siteUrl,
  journalPath,
}: PostEditorProps) {
  const t = useTranslations("Studio.posts");
  // A new draft's placeholder title ("Untitled") shows as an empty field,
  // so Any does not have to delete it first.
  const [title, setTitle] = useState(translation.title === NEW_POST_TITLE ? "" : translation.title);
  const [slug, setSlug] = useState(translation.slug);
  // Whether Any chose the slug. Until then it follows the title: it is
  // still the provisional one, or the one the title gives.
  const [slugEdited, setSlugEdited] = useState(
    () => !isProvisionalSlug(translation.slug) && translation.slug !== slugify(translation.title),
  );
  const [excerpt, setExcerpt] = useState(translation.excerpt);
  const [seoTitle, setSeoTitle] = useState(translation.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(translation.seoDescription ?? "");
  // The text as the editor reports it, so that opening it is not a change.
  // A document the editor cannot open stays as it was read, and is sent
  // back unchanged with the title and the excerpt.
  const [content, setContent] = useState(() =>
    canEditContent(translation.content) ? editorDocument(translation.content) : translation.content,
  );
  const { indicator, fieldErrors, canRetry, canSave, conflict, requestSave, saveNow } =
    useTranslationSaver({
      postId,
      locale: translation.locale,
      status,
      values: { title, slug, excerpt, content, seoTitle, seoDescription },
      updatedAt: translation.updatedAt,
    });
  // The publish dialog saves these changes before it checks the article.
  useProvideEditorSave(saveNow);
  const excerptRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  // On the site already: links to this address exist, so its slug stays.
  // From the props, not from state: when Any updates a published article
  // and this translation appears on the site, the page renders again with
  // the date, and the field locks.
  const locked = translation.firstPublishedAt !== null;

  // The same rule as the server's, on what is on screen now.
  const { ready, missing } = translationReadiness({ title, slug, excerpt, content });

  // The slug a title suggests. A title too short for a valid one (none
  // yet, or "Té") keeps the provisional slug, as a new draft has.
  function suggestedSlug(text: string): string {
    const fromTitle = slugify(text);
    return fromTitle.length >= SLUG_MIN_LENGTH ? fromTitle : provisionalSlug(postId);
  }

  // Each change of the title also changes the slug, while it follows the
  // title: in the event handler, as part of the same change, not in an
  // effect that would run after it.
  function handleTitleChange(value: string) {
    // Pasted line breaks become spaces.
    const nextTitle = value.replace(/\s*\n\s*/g, " ");
    setTitle(nextTitle);
    if (!slugEdited && !locked) {
      setSlug(suggestedSlug(nextTitle));
    }
  }

  function handleSlugChange(value: string) {
    setSlug(value);
    setSlugEdited(true);
  }

  // Leaving the slug's field: what Any typed becomes a valid slug
  // ("Mesa de Otoño" → "mesa-de-otono"), on screen, so what is saved is
  // what Any sees. Left empty, the slug follows the title again.
  function handleSlugBlur(value: string) {
    const typed = slugify(value);
    if (typed === "") {
      setSlugEdited(false);
      setSlug(suggestedSlug(title));
    } else {
      setSlug(typed);
    }
  }

  // Before another language's tab: this one's changes are saved first.
  async function handleBeforeLeave(): Promise<boolean> {
    // After a conflict nothing can be saved here, and the notice above the
    // fields already says what to do.
    if (conflict) {
      return true;
    }
    // Saving a published article changes the site: Any decides, as with the
    // "Actualizar" button.
    if (status === "published" && canSave && !window.confirm(t("translations.updateFirst"))) {
      return false;
    }
    return saveNow();
  }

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
    <TranslationTabs
      postId={postId}
      active={translation.locale}
      languages={languages.map((language) =>
        language.locale === translation.locale ? { ...language, ready } : language,
      )}
      missing={missing}
      onBeforeLeave={handleBeforeLeave}
      busy={indicator === "saving"}
      actions={tabActions}
    >
      <div className="flex min-w-0 flex-col gap-6">
        {conflict && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{t("editor.save.conflict")}</p>
            {/* A full reload: the page, and this editor, start again from
              what is saved. */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              className="self-start sm:self-auto"
            >
              {t("editor.save.reload")}
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {/* A textarea, not an input, so a long title wraps instead of
            scrolling. field-sizing-content makes it as tall as its text. */}
          <textarea
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            onKeyDown={handleTitleKeyDown}
            readOnly={conflict}
            rows={1}
            lang={translation.locale}
            aria-label={t("editor.titleLabel")}
            aria-invalid={fieldErrors.title ? true : undefined}
            aria-describedby={fieldErrors.title ? `${id}-title-error` : undefined}
            placeholder={t("editor.titlePlaceholder")}
            className="field-sizing-content w-full resize-none border-b border-transparent bg-transparent pb-2 font-display text-4xl leading-[1.15] font-medium outline-none placeholder:text-muted-foreground focus-visible:border-input aria-invalid:border-destructive md:text-5xl"
          />
          <FieldError id={`${id}-title-error`} error={fieldErrors.title} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-excerpt`} className="text-sm font-medium">
            {t("editor.excerptLabel")}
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
            placeholder={t("editor.excerptPlaceholder")}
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
                        <span className="hidden sm:inline">{t("editor.save.updatePublished")}</span>
                        <span className="sm:hidden">{t("editor.save.update")}</span>
                      </>
                    ) : (
                      t("editor.save.saveScheduled")
                    )}
                  </Button>
                )}
              </>
            }
          />
          <FieldError id={`${id}-content-error`} error={fieldErrors.content} />
        </div>

        <Card>
          <CardHeader>
            <h3 className="text-base">{t("editor.seo.title")}</h3>
            <CardDescription>{t("editor.seo.description")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <SlugField
              id={`${id}-slug`}
              value={slug}
              prefix={`${journalPath}/`}
              onChange={handleSlugChange}
              onBlur={handleSlugBlur}
              locked={locked}
              willLock={status === "published" && !locked}
              readOnly={conflict}
              error={fieldErrors.slug}
            />
            <SeoField
              id={`${id}-seo-title`}
              label={t("editor.seo.seoTitleLabel")}
              hint={t("editor.seo.seoTitleHint")}
              value={seoTitle}
              onChange={setSeoTitle}
              placeholder={title}
              recommendedLength={SEO_TITLE_RECOMMENDED_LENGTH}
              readOnly={conflict}
              lang={translation.locale}
              error={fieldErrors.seoTitle}
            />
            <SeoField
              id={`${id}-seo-description`}
              label={t("editor.seo.seoDescriptionLabel")}
              hint={t("editor.seo.seoDescriptionHint")}
              value={seoDescription}
              onChange={setSeoDescription}
              placeholder={excerpt}
              recommendedLength={SEO_DESCRIPTION_RECOMMENDED_LENGTH}
              multiline
              readOnly={conflict}
              lang={translation.locale}
              error={fieldErrors.seoDescription}
            />
            <SearchPreview
              siteUrl={siteUrl}
              journalPath={journalPath}
              slug={isProvisionalSlug(slug) ? null : slug}
              // The site's fallbacks: seoTitle ?? title, seoDescription ??
              // excerpt (journal/[slug]/page.tsx).
              title={seoTitle.trim() || title.trim()}
              description={seoDescription.trim() || excerpt.trim()}
              lang={translation.locale}
            />
          </CardContent>
        </Card>
      </div>
    </TranslationTabs>
  );
}
