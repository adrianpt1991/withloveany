"use client";

import { type Locale, useTranslations } from "next-intl";
import { useActionState, useId, useState } from "react";
import { FieldError } from "@/components/studio/field-error";
import { Button } from "@/components/studio/ui/button";
import { Input } from "@/components/studio/ui/input";
import { useToastManager } from "@/components/studio/ui/toast";
import { routing } from "@/i18n/routing";
import { createTerm, type TermFormState, updateTerm } from "@/lib/studio/term-actions";
import type { StudioTermDetail } from "@/lib/studio/taxonomy-list";
import { requiresAllLocales, type TermKind } from "@/lib/validation/taxonomy";
import { TermImageField } from "./term-image-field";
import { TermTranslationFields } from "./term-translation-fields";
import { useTermFields } from "./use-term-fields";

type TermFormProps = {
  kind: TermKind;
  // The term to edit; none to create one.
  term?: StudioTermDetail;
  // The path before a slug on the site, per language, such as
  // { en: "/rooms/", es: "/es/rooms/" }. None for tags.
  prefixes?: Partial<Record<Locale, string>>;
  // Saved: the panel closes.
  onSaved: () => void;
};

// A room, category or tag in the side panel: a name and a slug per
// language, its key, and a room's photo. Saved with the createTerm or
// updateTerm Server Action.
//
// The fields are controlled: a slug follows its name as Any types it
// (useTermFields). React leaves controlled fields alone after an action, so
// what is on screen stays, saved or not.
export function TermForm({ kind, term, prefixes, onSaved }: TermFormProps) {
  const t = useTranslations("Studio.taxonomy.form");
  const { add } = useToastManager();
  const id = useId();
  const fields = useTermFields({ translations: term?.translations, slugLocked: term?.slugLocked });
  const [cover, setCover] = useState(term?.cover ?? null);
  const savedMessage = t(term ? "saved" : "created", { kind });

  // The wrapper calls the action, then shows the toast and closes the panel
  // when it saved. The action renders the page again (updateTag), with the
  // list as it is now.
  const [state, formAction, pending] = useActionState(
    async (previousState: TermFormState, formData: FormData): Promise<TermFormState> => {
      const result = await (term ? updateTerm : createTerm)(previousState, formData);
      if (result?.saved) {
        add({ title: savedMessage });
        onSaved();
      }
      return result;
    },
    null,
  );
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="kind" value={kind} />

      {routing.locales.map((locale) => (
        <TermTranslationFields
          key={locale}
          id={`${id}-${locale}`}
          locale={locale}
          optional={locale !== routing.defaultLocale && !requiresAllLocales(kind)}
          name={fields.names[locale]}
          slug={fields.slugs[locale]}
          locked={fields.isLocked(locale)}
          prefix={prefixes?.[locale]}
          errors={errors}
          onNameChange={(value) => fields.changeName(locale, value)}
          onSlugChange={(value) => fields.changeSlug(locale, value)}
          onSlugBlur={(value) => fields.blurSlug(locale, value)}
        />
      ))}

      {term ? (
        // The key of an existing term: shown, and sent to name the term.
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t("key")}</p>
          <p className="font-mono text-sm">{term.key}</p>
          <input type="hidden" name="key" value={term.key} />
          <p className="text-sm text-muted-foreground">{t("keyFixed", { kind })}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-key`} className="text-sm font-medium">
            {t("key")}
          </label>
          <Input
            id={`${id}-key`}
            name="key"
            value={fields.key}
            onChange={(event) => fields.changeKey(event.target.value)}
            onBlur={(event) => fields.blurKey(event.target.value)}
            placeholder={t("keyPlaceholder")}
            // A key is not a word to correct or capitalize.
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            className="font-mono"
            aria-invalid={errors.key ? true : undefined}
            aria-describedby={[`${id}-key-hint`, errors.key && `${id}-key-error`]
              .filter(Boolean)
              .join(" ")}
          />
          <p id={`${id}-key-hint`} className="text-sm text-muted-foreground">
            {t("keyHint", { kind })}
          </p>
          <FieldError id={`${id}-key-error`} error={errors.key} />
        </div>
      )}

      {kind === "rooms" && <TermImageField image={cover} onChange={setCover} disabled={pending} />}
      {/* An error from the photo's id, which the form always sends right:
          a tampered request. */}
      <FieldError id={`${id}-image-error`} error={errors.coverMediaId} />

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? t("pending") : t(term ? "save" : "create")}
      </Button>
    </form>
  );
}
