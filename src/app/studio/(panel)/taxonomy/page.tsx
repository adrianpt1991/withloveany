import { PlusIcon, TagsIcon } from "lucide-react";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { EmptyState } from "@/components/studio/empty-state";
import { FlashToast } from "@/components/studio/flash-toast";
import { TaxonomyTabs } from "@/components/studio/taxonomy/taxonomy-tabs";
import { TermSheet } from "@/components/studio/taxonomy/term-sheet";
import { TermsTable } from "@/components/studio/taxonomy/terms-table";
import { buttonVariants } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { requireRole } from "@/lib/auth/session";
import { FLASH_COOKIE, toFlash } from "@/lib/studio/flash";
import { parseTaxonomyParams, taxonomyHref } from "@/lib/studio/taxonomy-list";
import { getStudioTermDetail, getStudioTerms } from "@/lib/studio/terms";
import type { TermKind } from "@/lib/validation/taxonomy";

// Rooms, categories and tags, at /studio/taxonomy. Editors and admins.
// Seasons are fixed in the code, with their colors, and are not edited here.
//
// As in the image library, what it shows lives in the URL: ?tab= is the
// list (rooms when absent), ?edit=<key> the term open in the side panel,
// and ?new=1 the panel to create one. searchParams only exists once a
// request arrives, so the page renders on each request, inside
// loading.tsx's <Suspense>.
export default async function TaxonomyPage({ searchParams }: PageProps<"/studio/taxonomy">) {
  await requireRole("editor", "/studio/taxonomy");

  const { kind, panel } = parseTaxonomyParams(await searchParams);
  const [terms, detail, t, tFlash, cookieStore] = await Promise.all([
    getStudioTerms(kind),
    panel?.mode === "edit" ? getStudioTermDetail(kind, panel.key) : null,
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.taxonomy" }),
    getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.flash" }),
    cookies(),
  ]);

  // A notice left by a Server Action that redirected here: "Eliminado"
  // (see src/lib/studio/flash.ts).
  const flash = toFlash(cookieStore.get(FLASH_COOKIE)?.value);
  const closeHref = taxonomyHref({ kind });
  const prefixes = slugPrefixes(kind);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {flash && <FlashToast flash={flash} message={tFlash(flash)} />}

      <TaxonomyTabs active={kind}>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <p className="max-w-2xl text-sm text-muted-foreground">{t("intro", { kind })}</p>
            <Link
              href={taxonomyHref({ kind, panel: { mode: "new" } })}
              scroll={false}
              className={buttonVariants({ className: "shrink-0 self-start" })}
            >
              <PlusIcon aria-hidden="true" />
              {t("new", { kind })}
            </Link>
          </div>

          {terms.length > 0 ? (
            <TermsTable kind={kind} terms={terms} />
          ) : (
            <EmptyState
              icon={TagsIcon}
              title={t("empty.title", { kind })}
              description={t("empty.description", { kind })}
              className="rounded-lg border border-dashed py-16"
            />
          )}

          <p className="text-sm text-muted-foreground">{t("seasonsNote")}</p>
        </div>
      </TaxonomyTabs>

      {/* The key: another term, or the new one, gets a new panel, with its
          own state. A key that matches no term (deleted, or a hand-edited
          URL) opens nothing. */}
      {panel?.mode === "new" && (
        <TermSheet key="new" kind={kind} prefixes={prefixes} closeHref={closeHref} />
      )}
      {detail && (
        <TermSheet
          key={detail.key}
          kind={kind}
          term={detail}
          prefixes={prefixes}
          closeHref={closeHref}
        />
      )}
    </div>
  );
}

// The path before a term's slug on the site, in each language: "/rooms/"
// and "/es/rooms/". None for tags, which have no page yet.
function slugPrefixes(kind: TermKind): Partial<Record<Locale, string>> | undefined {
  if (kind === "tags") {
    return undefined;
  }
  const href = kind === "rooms" ? "/rooms" : "/categories";
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, `${getPathname({ locale, href })}/`]),
  );
}
