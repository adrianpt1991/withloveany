"use client";

import { CircleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Locale } from "next-intl";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import { Textarea } from "@/components/studio/ui/textarea";
import { cn } from "@/lib/utils";
import type { ValidationError } from "@/lib/validation/errors";

type SeoFieldProps = {
  // The prefix of the ids of the field and its texts.
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  // What the site uses while the field is empty: the title or the excerpt.
  placeholder: string;
  // Past this many characters, search engines may cut the text: the counter
  // warns, and the text is saved all the same.
  recommendedLength: number;
  // A textarea, for the description.
  multiline?: boolean;
  readOnly?: boolean;
  lang: Locale;
  error?: ValidationError;
};

// The SEO title or the SEO description of a translation, with a character
// counter that warns past the recommended length without stopping the save.
export function SeoField({
  id,
  label,
  hint,
  value,
  onChange,
  placeholder,
  recommendedLength,
  multiline = false,
  readOnly = false,
  lang,
  error,
}: SeoFieldProps) {
  const t = useTranslations("Studio.posts.editor.seo");
  // As it will be saved: the spaces around it are dropped.
  const count = value.trim().length;
  const tooLong = count > recommendedLength;

  const fieldProps = {
    id: `${id}-input`,
    value,
    // Pasted line breaks become spaces: a search result is one paragraph.
    onChange: (event: { target: { value: string } }) =>
      onChange(event.target.value.replace(/\s*\n\s*/g, " ")),
    readOnly,
    lang,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": `${id}-hint ${id}-count${error ? ` ${id}-error` : ""}`,
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`${id}-input`} className="text-sm font-medium">
          {label}
        </label>
        <p
          id={`${id}-count`}
          className={cn(
            "flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums",
            tooLong && "font-medium text-foreground",
          )}
        >
          {tooLong && (
            <>
              {/* Terracotta, the studio's "incomplete" color, only on the
                icon: as text on ivory it lacks contrast. */}
              <CircleAlertIcon aria-hidden="true" className="size-3.5 text-terracotta" />
              {t("tooLong")}{" "}
            </>
          )}
          <span aria-hidden="true">{t("counter", { count, max: recommendedLength })}</span>
          <span className="sr-only">{t("counterLabel", { count, max: recommendedLength })}</span>
        </p>
      </div>

      {multiline ? <Textarea rows={2} {...fieldProps} /> : <Input {...fieldProps} />}

      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </p>
      <FieldError id={`${id}-error`} error={error} />

      {/* Said aloud as soon as the text passes the recommended length, not
          on every keystroke. Always in the page, even empty: a screen
          reader only announces changes in a region it already knows. */}
      <p aria-live="polite" className="sr-only">
        {tooLong ? t("tooLong") : ""}
      </p>
    </div>
  );
}
