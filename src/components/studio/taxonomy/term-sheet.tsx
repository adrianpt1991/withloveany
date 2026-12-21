"use client";

import { type Locale, useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/studio/ui/sheet";
import { type StudioTermDetail, termDisplayName } from "@/lib/studio/taxonomy-list";
import type { TermKind } from "@/lib/validation/taxonomy";
import { DeleteTermButton } from "./delete-term-button";
import { TermForm } from "./term-form";

type TermSheetProps = {
  kind: TermKind;
  // The term to edit, with where it is used; none to create one.
  term?: StudioTermDetail;
  // For the slug fields: see TermForm.
  prefixes?: Partial<Record<Locale, string>>;
  // The tab without the panel: where closing it goes.
  closeHref: string;
};

// The side panel of /studio/taxonomy, to create a room, category or tag
// (?new=1) or to edit one (?edit=<key>): its form, the articles that use
// it, and "Eliminar". The page renders it while the URL asks for it, as the
// image library does with ?image=.
//
// It opens at once. Closing it (Escape, a click outside, ×, or a save)
// first plays the closing animation; then onOpenChangeComplete takes the
// panel out of the URL, and the page renders without it. replace: closing
// it does not add a step to the history.
export function TermSheet({ kind, term, prefixes, closeHref }: TermSheetProps) {
  const t = useTranslations("Studio.taxonomy.panel");
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(true);
  // The term's name, for the title and the delete dialog.
  const name = term ? termDisplayName(term, locale).name : "";

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) {
          router.replace(closeHref, { scroll: false });
        }
      }}
    >
      <SheetContent
        closeLabel={t("close")}
        className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader className="pr-12">
          <SheetTitle>{term ? t("editTitle", { kind, name }) : t("newTitle", { kind })}</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-8 px-4 pb-6">
          <TermForm kind={kind} term={term} prefixes={prefixes} onSaved={() => setOpen(false)} />

          {term && (
            <>
              <section aria-labelledby="term-usage-title" className="flex flex-col gap-2">
                <h3 id="term-usage-title" className="text-base">
                  {t("usage.title")}
                </h3>
                {term.usages.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("usage.none", { kind })}</p>
                ) : (
                  <ul className="flex list-disc flex-col gap-1 pl-4 text-sm">
                    {term.usages.map((usage) => (
                      <li key={usage.postId}>
                        {/* The article's page in the studio, where its
                            settings can take the term away. */}
                        <Link
                          href={`/studio/posts/${usage.postId}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {usage.title ?? t("usage.untitled")}
                        </Link>{" "}
                        <span className="text-muted-foreground">
                          ({t("usage.status", { status: usage.status })})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <DeleteTermButton
                kind={kind}
                termKey={term.key}
                name={name}
                usageCount={term.usages.length}
              />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
