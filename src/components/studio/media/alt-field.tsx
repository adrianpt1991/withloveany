"use client";

import { LightbulbIcon } from "lucide-react";
import { type Locale, useTranslations } from "next-intl";
import { FieldError } from "@/components/studio/field-error";
import { Textarea } from "@/components/studio/ui/textarea";
import { ALT_MAX_LENGTH } from "@/lib/media/upload-rules";
import type { ImageAltErrors } from "@/lib/validation/media";

// An image's alt text fields and their help, shared by the upload dialog and
// the detail panel.

type AltFieldProps = {
  id: string;
  // Which text: English, required, or Spanish, optional.
  locale: Locale;
  // The form field's name, for a form that posts to a Server Action.
  name?: string;
  value: string;
  onChange: (value: string) => void;
  error?: ImageAltErrors["altEn"];
  disabled: boolean;
};

// A controlled <textarea>: React holds its value, for the counter and for
// the form. Its hint, counter and error are linked to it.
export function AltField({ id, locale, name, value, onChange, error, disabled }: AltFieldProps) {
  const t = useTranslations("Studio.media.alt");
  const required = locale === "en";
  const hint = required ? undefined : t("esHint");
  const describedBy = [hint && `${id}-hint`, `${id}-count`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {t(locale)}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <Textarea
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={ALT_MAX_LENGTH}
        rows={2}
        // Not `required`: the browser would show its own message, in its own
        // language, instead of the studio's.
        aria-required={required || undefined}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      <p id={`${id}-count`} className="self-end text-xs text-muted-foreground tabular-nums">
        {t("count", { count: value.length, max: ALT_MAX_LENGTH })}
      </p>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

// How to write good alt text, next to the fields.
export function AltHelp() {
  const t = useTranslations("Studio.media.alt");

  return (
    <div className="flex gap-3 rounded-lg bg-muted/50 p-3 text-sm">
      <LightbulbIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-1">
        <p className="font-medium">{t("helpTitle")}</p>
        <ul className="flex list-disc flex-col gap-1 pl-4 text-muted-foreground">
          <li>{t("helpDescribe")}</li>
          <li>{t("helpDirect")}</li>
          <li>{t("helpTitleRepeat")}</li>
        </ul>
      </div>
    </div>
  );
}
