import { getFormatter, getTranslations } from "next-intl/server";
import Link from "next/link";
import { buttonVariants } from "@/components/studio/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/studio/ui/table";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";
import { type StudioTerm, taxonomyHref, termDisplayName } from "@/lib/studio/taxonomy-list";
import { isOrderedKind, type TermKind } from "@/lib/validation/taxonomy";
import { cn } from "@/lib/utils";
import { MoveTermButtons } from "./move-term-buttons";

type TermsTableProps = {
  kind: TermKind;
  // In the order of the list: the site's for rooms and categories,
  // alphabetical for tags.
  terms: StudioTerm[];
};

// The rooms, categories or tags of a tab, one row each: the name in the
// studio's language, the languages it has, how many articles use it, its
// place in the site's order (rooms and categories), and "Editar", which
// opens the side panel. Narrow screens leave out the languages, which the
// panel also shows.
export async function TermsTable({ kind, terms }: TermsTableProps) {
  const locale = siteConfig.studioLocale;
  const [t, tStudio, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio.taxonomy.table" }),
    getTranslations({ locale, namespace: "Studio" }),
    getFormatter({ locale }),
  ]);

  return (
    <Table>
      <TableCaption className="sr-only">{t("caption", { kind })}</TableCaption>

      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>{t("name")}</TableHead>
          <TableHead className="hidden sm:table-cell">{t("languages")}</TableHead>
          <TableHead className="text-right">{t("posts")}</TableHead>
          {isOrderedKind(kind) && <TableHead>{t("order")}</TableHead>}
          <TableHead>
            <span className="sr-only">{t("actions")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {terms.map((term, index) => {
          const { name, locale: nameLocale } = termDisplayName(term, locale);
          const languages = routing.locales.filter((code) => term.translations[code]);

          return (
            <TableRow key={term.key}>
              {/* w-full with max-w-0: the name takes the room the other
                  columns leave, and a long one is cut with an ellipsis. */}
              <TableCell className="w-full max-w-0 py-3">
                <span className="block truncate font-medium">{name}</span>
                {/* A tag without a name in the studio's language shows
                    the English one. */}
                {nameLocale !== locale && (
                  <span className="text-xs text-muted-foreground">
                    {nameLocale === null ? t("noName") : t("untranslated")}
                  </span>
                )}
              </TableCell>

              <TableCell className="hidden sm:table-cell">
                <span
                  aria-hidden="true"
                  className="text-xs font-medium tracking-wide text-muted-foreground"
                >
                  {routing.locales.map((code, codeIndex) => (
                    <span key={code}>
                      {codeIndex > 0 && " · "}
                      <span
                        className={cn(
                          !term.translations[code] && "text-muted-foreground/50 line-through",
                        )}
                      >
                        {code.toUpperCase()}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="sr-only">
                  {format.list(languages.map((code) => tStudio(`languages.${code}`)))}
                </span>
              </TableCell>

              <TableCell className="text-right tabular-nums">{term.postCount}</TableCell>

              {isOrderedKind(kind) && (
                <TableCell>
                  <MoveTermButtons
                    kind={kind}
                    termKey={term.key}
                    name={name}
                    position={index + 1}
                    total={terms.length}
                  />
                </TableCell>
              )}

              <TableCell>
                {/* scroll={false}: the list stays where it is behind the
                    panel. */}
                <Link
                  href={taxonomyHref({ kind, panel: { mode: "edit", key: term.key } })}
                  scroll={false}
                  aria-label={t("editLabel", { name })}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  {t("edit")}
                </Link>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
