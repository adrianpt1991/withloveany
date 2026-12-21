import type { Locale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { TranslationField, TranslationReadiness } from "@/lib/content/translation-readiness";

// What an article needs before it is published, and what Any should know.
// Pure: the publish dialog shows it, and publishing applies it again on the
// server, on the article as the database has it (src/lib/studio/publishing.ts).

// What the checklist looks at, as publishing.ts reads it.
export type PublishFacts = {
  // Each translation the article has, with translationReadiness()'s answer.
  translations: { locale: Locale; readiness: TranslationReadiness }[];
  // The cover's alt text in English, which every image of the library has.
  cover: { altEn: string } | null;
  // false for all year, a valid choice.
  hasSeason: boolean;
  hasCategory: boolean;
  roomCount: number;
};

export type ChecklistItem =
  // Missing: publishing waits for it. Warning: Any should know, but it does
  // not stop publishing.
  | { key: "english"; state: "ok" | "missing"; missing: TranslationField[] }
  | { key: "cover" | "category" | "rooms"; state: "ok" | "missing" }
  | { key: "season"; state: "ok"; allYear: boolean }
  // Another language: published with the article if it is ready, left out
  // until it is otherwise.
  | { key: "translation"; locale: Locale; state: "ok" | "warning" };

export type PublishChecklist = {
  // In the order the dialog shows them.
  items: ChecklistItem[];
  canPublish: boolean;
  // The languages that appear on the site once it is published.
  readyLocales: Locale[];
};

export function publishChecklist(facts: PublishFacts): PublishChecklist {
  const english = facts.translations.find(({ locale }) => locale === routing.defaultLocale);
  // Every article has an English translation; were it gone, nothing is ready.
  const englishMissing = english?.readiness.missing ?? ["title", "slug", "excerpt", "content"];

  const items: ChecklistItem[] = [
    {
      key: "english",
      state: englishMissing.length === 0 ? "ok" : "missing",
      missing: englishMissing,
    },
    {
      key: "cover",
      state: facts.cover && facts.cover.altEn.trim() !== "" ? "ok" : "missing",
    },
    // All year is a season of its own: nothing to choose to publish.
    { key: "season", state: "ok", allYear: !facts.hasSeason },
    { key: "category", state: facts.hasCategory ? "ok" : "missing" },
    { key: "rooms", state: facts.roomCount > 0 ? "ok" : "missing" },
  ];

  // The other languages the article has (Spanish, today), in the site's
  // order. One without a translation has nothing to say.
  for (const locale of routing.locales) {
    const translation = facts.translations.find((t) => t.locale === locale);
    if (locale !== routing.defaultLocale && translation) {
      items.push({
        key: "translation",
        locale,
        state: translation.readiness.ready ? "ok" : "warning",
      });
    }
  }

  return {
    items,
    canPublish: items.every((item) => item.state !== "missing"),
    readyLocales: facts.translations
      .filter(({ readiness }) => readiness.ready)
      .map(({ locale }) => locale),
  };
}
