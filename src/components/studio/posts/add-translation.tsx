"use client";

import { LanguagesIcon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { EmptyState } from "@/components/studio/empty-state";
import { Button } from "@/components/studio/ui/button";
import { addPostTranslation } from "@/lib/studio/post-actions";
import { type TabLanguage, TranslationTabs } from "./translation-tabs";

type AddTranslationProps = {
  postId: string;
  // The language the article does not have yet: the active tab.
  locale: Locale;
  languages: TabLanguage[];
};

// The tab of a language the article has no translation in: "Añadir versión
// en español", empty or as a copy of the English one.
//
// One form, two submit buttons with name="source": the form data carries the
// value of the one pressed. On success the action renders this page again,
// which then shows the new translation's editor.
export function AddTranslation({ postId, locale, languages }: AddTranslationProps) {
  const t = useTranslations("Studio.posts.translations.add");
  const [state, formAction, pending] = useActionState(addPostTranslation, null);

  return (
    <TranslationTabs postId={postId} active={locale} languages={languages} busy={pending}>
      <form action={formAction} className="rounded-lg border border-dashed py-6">
        <input type="hidden" name="postId" value={postId} />
        <input type="hidden" name="locale" value={locale} />
        <EmptyState
          icon={LanguagesIcon}
          title={t("title", { locale })}
          description={t("description")}
        >
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="submit" name="source" value="blank" variant="outline" disabled={pending}>
              {t("blank")}
            </Button>
            <Button type="submit" name="source" value="copy" disabled={pending}>
              {t("copy")}
            </Button>
          </div>
          <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
            {pending && t("pending")}
          </p>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {t(`errors.${state.error}`)}
            </p>
          )}
        </EmptyState>
      </form>
    </TranslationTabs>
  );
}
