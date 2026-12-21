"use client";

import { InfoIcon, LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import { isProvisionalSlug } from "@/lib/studio/draft";
import type { ValidationError } from "@/lib/validation/errors";

type SlugFieldProps = {
  // The prefix of the ids of the field and its texts.
  id: string;
  // The field's name in a form that posts it, such as a taxonomy term's.
  name?: string;
  value: string;
  // The path before the slug, such as /journal/ or /es/journal/. None for a
  // slug that is in no address yet, such as a tag's.
  prefix?: string;
  // The text under the field and in it, when the slug follows something
  // other than an article's title, such as a term's name.
  hint?: string;
  placeholder?: string;
  // Typing: the slug is Any's from now on.
  onChange: (value: string) => void;
  // Leaving the field, with what it holds: the editor tidies it up.
  onBlur: (value: string) => void;
  // The translation has been on the site: its slug can no longer change.
  locked: boolean;
  // The article is published but this translation is not on the site yet:
  // once it is, its slug will be locked.
  willLock?: boolean;
  readOnly?: boolean;
  error?: ValidationError;
};

// A translation's slug, the last part of its address on the site: an
// article's, or a room's, category's or tag's (/studio/taxonomy). A locked
// slug shows the same notice in both.
export function SlugField({
  id,
  name,
  value,
  prefix,
  hint,
  placeholder,
  onChange,
  onBlur,
  locked,
  willLock = false,
  readOnly = false,
  error,
}: SlugFieldProps) {
  const t = useTranslations("Studio.posts.editor.seo");
  const describedBy = [`${id}-hint`, willLock && `${id}-notice`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-input`} className="text-sm font-medium">
        {t("slugLabel")}
      </label>
      <div className="flex min-w-0 items-center gap-1">
        {/* Part of the address, not of the slug: shown, not edited. */}
        {prefix && <span className="shrink-0 text-sm text-muted-foreground">{prefix}</span>}
        <Input
          id={`${id}-input`}
          name={name}
          // The provisional slug of a new draft is not Any's: the field
          // shows it empty, with the placeholder, as the title does.
          value={isProvisionalSlug(value) ? "" : value}
          onChange={(event) => onChange(event.target.value)}
          // A read-only field has nothing of Any's to tidy up.
          onBlur={readOnly || locked ? undefined : (event) => onBlur(event.target.value)}
          readOnly={readOnly || locked}
          placeholder={placeholder ?? t("slugPlaceholder")}
          // A slug is not a word to correct or capitalize.
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={locked ? "bg-muted text-muted-foreground" : undefined}
        />
      </div>

      {locked ? (
        <p id={`${id}-hint`} className="flex gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t("slugLocked")}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint ?? t("slugHint")}
        </p>
      )}
      {willLock && (
        <p id={`${id}-notice`} className="flex gap-2 text-sm">
          <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          {t("slugWillLock")}
        </p>
      )}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}
