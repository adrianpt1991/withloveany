"use client";

import type { Locale } from "next-intl";
import { useState } from "react";
import { routing } from "@/i18n/routing";
import { slugify } from "@/lib/content/slugify";
import type { TermTranslation } from "@/lib/validation/taxonomy";

// A slug or a key that follows a name, as an article's slug follows its
// title (post-editor.tsx): until Any types in it (edited), each change of
// the name gives it a new value.
type FollowingField = { value: string; edited: boolean };

type UseTermFieldsOptions = {
  // The term's saved translations; none for a new term.
  translations?: Partial<Record<Locale, TermTranslation>>;
  // A published article uses the term: its saved slugs no longer change.
  slugLocked?: boolean;
};

// The fields of a room, category or tag being created or edited: a name and
// a slug per language, and the key of a new term, which follows the English
// name. Shared by the taxonomy's side panel and the new-tag dialog of an
// article's settings.
//
// Each change of a name also changes what follows it, in the same event
// handler, not in an effect that would run after it.
export function useTermFields({ translations = {}, slugLocked = false }: UseTermFieldsOptions) {
  const [names, setNames] = useState(() => byLocale((locale) => translations[locale]?.name ?? ""));
  const [slugs, setSlugs] = useState(() =>
    byLocale((locale): FollowingField => {
      const saved = translations[locale];
      // A saved slug that is not the one its name gives was chosen by Any.
      return saved
        ? { value: saved.slug, edited: saved.slug !== slugify(saved.name) }
        : { value: "", edited: false };
    }),
  );
  const [key, setKey] = useState<FollowingField>({ value: "", edited: false });

  // A slug already on the site.
  function isLocked(locale: Locale): boolean {
    return slugLocked && translations[locale] !== undefined;
  }

  function changeName(locale: Locale, value: string) {
    setNames((current) => ({ ...current, [locale]: value }));
    if (!slugs[locale].edited && !isLocked(locale)) {
      setSlugs((current) => ({ ...current, [locale]: { value: slugify(value), edited: false } }));
    }
    if (locale === routing.defaultLocale && !key.edited) {
      setKey({ value: slugify(value), edited: false });
    }
  }

  function changeSlug(locale: Locale, value: string) {
    setSlugs((current) => ({ ...current, [locale]: { value, edited: true } }));
  }

  // Leaving a slug's field: what Any typed becomes a valid slug, on screen.
  // Left empty, it follows the name again.
  function blurSlug(locale: Locale, value: string) {
    setSlugs((current) => ({ ...current, [locale]: tidy(value, names[locale]) }));
  }

  function changeKey(value: string) {
    setKey({ value, edited: true });
  }

  function blurKey(value: string) {
    setKey(tidy(value, names[routing.defaultLocale]));
  }

  return {
    names,
    slugs: byLocale((locale) => slugs[locale].value),
    key: key.value,
    isLocked,
    changeName,
    changeSlug,
    blurSlug,
    changeKey,
    blurKey,
  };
}

function tidy(typed: string, name: string): FollowingField {
  const slug = slugify(typed);
  return slug === "" ? { value: slugify(name), edited: false } : { value: slug, edited: true };
}

function byLocale<T>(value: (locale: Locale) => T): Record<Locale, T> {
  return Object.fromEntries(routing.locales.map((locale) => [locale, value(locale)])) as Record<
    Locale,
    T
  >;
}
