"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type ReactNode, useTransition } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/studio/ui/tabs";
import { taxonomyHref } from "@/lib/studio/taxonomy-list";
import { TERM_KINDS, type TermKind } from "@/lib/validation/taxonomy";

type TaxonomyTabsProps = {
  // The tab shown, the one in the URL.
  active: TermKind;
  // The active tab's content, rendered on the server.
  children: ReactNode;
};

// Espacios, Categorías and Etiquetas on /studio/taxonomy. Each tab is a URL
// (?tab=categories): choosing one navigates, and the server sends the page
// with that list. The arrow keys move between the tabs.
export function TaxonomyTabs({ active, children }: TaxonomyTabsProps) {
  const t = useTranslations("Studio.taxonomy.tabs");
  const router = useRouter();
  // A transition: isPending stays true until the next tab's page arrives.
  const [isPending, startTransition] = useTransition();

  function handleValueChange(value: unknown) {
    const kind = TERM_KINDS.find((item) => item === value);
    if (kind === undefined || kind === active) {
      return;
    }
    startTransition(() => router.push(taxonomyHref({ kind })));
  }

  return (
    // value only changes when the URL does: the tab chosen stays unselected
    // until its page arrives.
    <Tabs value={active} onValueChange={handleValueChange} className="gap-6">
      <TabsList aria-label={t("label")} aria-busy={isPending || undefined}>
        {TERM_KINDS.map((kind) => (
          <TabsTrigger key={kind} value={kind} disabled={isPending} className="px-3">
            {t(kind)}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value={active} className={isPending ? "opacity-60" : undefined}>
        {children}
      </TabsContent>
    </Tabs>
  );
}
