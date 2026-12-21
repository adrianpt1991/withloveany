"use client";

import { CheckIcon, CircleDashedIcon, PlusIcon } from "lucide-react";
import { hasLocale, type Locale, useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/studio/ui/tabs";
import { routing } from "@/i18n/routing";
import type { TranslationField } from "@/lib/content/translation-readiness";
import { postTabHref } from "@/lib/studio/post-tabs";

export type TabLanguage = {
  locale: Locale;
  // Whether its translation is ready for the site; null while the article
  // has none in this language.
  ready: boolean | null;
};

type TranslationTabsProps = {
  postId: string;
  // The tab shown, the one in the URL.
  active: Locale;
  // Every language of the site, in its order.
  languages: TabLanguage[];
  // What the active translation lacks to be ready, shown under the tabs.
  // undefined while it does not exist.
  missing?: TranslationField[];
  // Runs before leaving the active tab, to save its changes. Resolves to
  // whether the tab may change.
  onBeforeLeave?: () => Promise<boolean>;
  // A save is on its way: the tabs wait for it.
  busy?: boolean;
  // Next to the tabs, such as "Eliminar versión".
  actions?: ReactNode;
  // The active tab's content.
  children: ReactNode;
};

// EN and ES above an article's editor, each with the state of its
// translation. Each tab is a URL (src/lib/studio/post-tabs.ts): choosing one
// saves the active tab's changes first, then navigates, and the server sends
// the page with that language's translation.
//
// Tabs, not links: a link click on a published article with unsaved changes
// would ask "leave without saving?" (useTranslationSaver), and here the
// changes are saved instead.
export function TranslationTabs({
  postId,
  active,
  languages,
  missing,
  onBeforeLeave,
  busy = false,
  actions,
  children,
}: TranslationTabsProps) {
  const t = useTranslations("Studio");
  const format = useFormatter();
  const router = useRouter();
  // A transition: isPending stays true while the changes are saved and the
  // next tab's page arrives.
  const [isPending, startTransition] = useTransition();
  // The last attempt to leave did not save the changes.
  const [stayed, setStayed] = useState(false);

  function handleValueChange(value: unknown) {
    if (typeof value !== "string" || !hasLocale(routing.locales, value) || value === active) {
      return;
    }
    setStayed(false);
    startTransition(async () => {
      const canLeave = onBeforeLeave ? await onBeforeLeave() : true;
      if (!canLeave) {
        setStayed(true);
        return;
      }
      // After an await, an update is no longer part of the transition: it
      // needs its own to keep isPending until the page arrives.
      startTransition(() => router.push(postTabHref(postId, value)));
    });
  }

  return (
    // value only changes when the URL does: the tab chosen stays unselected
    // until its page arrives.
    <Tabs value={active} onValueChange={handleValueChange} className="gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList aria-label={t("posts.translations.label")} aria-busy={isPending || undefined}>
          {languages.map(({ locale, ready }) => (
            <TabsTrigger key={locale} value={locale} disabled={busy || isPending} className="px-3">
              <span aria-hidden="true" className="inline-flex items-center gap-1">
                {locale.toUpperCase()}
                {ready === null ? (
                  <PlusIcon className="size-3.5" />
                ) : ready ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <CircleDashedIcon className="size-3.5 text-terracotta" />
                )}
              </span>
              <span className="sr-only">
                {t("languageStatus", {
                  language: t(`languages.${locale}`),
                  status: ready === null ? "none" : ready ? "ready" : "incomplete",
                })}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
        {actions}
      </div>

      {missing && (
        <p className="text-sm text-muted-foreground">
          {missing.length === 0
            ? t("posts.translations.ready")
            : t("posts.translations.incomplete", {
                fields: format.list(
                  missing.map((field) => t(`posts.translations.fields.${field}`)),
                ),
              })}
        </p>
      )}
      {stayed && (
        <p role="alert" className="text-sm text-destructive">
          {t("posts.translations.stayed")}
        </p>
      )}

      {/* text-base: the panel's own text-sm would shrink the editor's
          text. */}
      <TabsContent value={active} className="text-base">
        {children}
      </TabsContent>
    </Tabs>
  );
}
