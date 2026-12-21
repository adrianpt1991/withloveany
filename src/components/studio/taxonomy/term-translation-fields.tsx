"use client";

import { type Locale, useTranslations } from "next-intl";
import { SlugField } from "@/components/studio/editor/slug-field";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import {
  NAME_MAX_LENGTH,
  TRANSLATION_FIELDS,
  type TermFormErrors,
} from "@/lib/validation/taxonomy";

type TermTranslationFieldsProps = {
  // The prefix of the ids of the fields and their texts.
  id: string;
  locale: Locale;
  // Spanish, for a tag: both fields may stay empty.
  optional: boolean;
  name: string;
  slug: string;
  // The slug is on the site already: read only.
  locked: boolean;
  // The path before the slug on the site, such as /es/rooms/. None for a
  // tag, which has no page yet.
  prefix?: string;
  // The form's errors: this language's fields take theirs.
  errors: TermFormErrors;
  onNameChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onSlugBlur: (value: string) => void;
};

// A term's name and slug in one language, in a <fieldset> whose <legend>
// names the language. The fields post as nameEn, slugEn, nameEs, slugEs
// (TRANSLATION_FIELDS), which the Server Actions read.
export function TermTranslationFields({
  id,
  locale,
  optional,
  name,
  slug,
  locked,
  prefix,
  errors,
  onNameChange,
  onSlugChange,
  onSlugBlur,
}: TermTranslationFieldsProps) {
  const t = useTranslations("Studio");
  const fields = TRANSLATION_FIELDS[locale];
  const nameError = errors[fields.name];

  return (
    <fieldset className="flex flex-col gap-4 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">
        {optional
          ? t("taxonomy.form.optionalLanguage", { language: t(`languages.${locale}`) })
          : t(`languages.${locale}`)}
      </legend>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-name`} className="text-sm font-medium">
          {t("taxonomy.form.name")}
        </label>
        <Input
          id={`${id}-name`}
          name={fields.name}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${id}-name-error` : undefined}
        />
        <FieldError id={`${id}-name-error`} error={nameError} />
      </div>

      <SlugField
        id={`${id}-slug`}
        name={fields.slug}
        value={slug}
        prefix={prefix}
        hint={prefix ? t("taxonomy.form.slugHint") : t("taxonomy.form.tagSlugHint")}
        placeholder={t("taxonomy.form.slugPlaceholder")}
        onChange={onSlugChange}
        onBlur={onSlugBlur}
        locked={locked}
        error={errors[fields.slug]}
      />
    </fieldset>
  );
}
