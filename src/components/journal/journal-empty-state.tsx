import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/button";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type JournalEmptyStateProps = {
  // With filters, nothing matched them. Without, this locale has no posts yet.
  hasFilters: boolean;
  className?: string;
};

export function JournalEmptyState({ hasFilters, className }: JournalEmptyStateProps) {
  const t = useTranslations("Journal");

  return (
    <div className={cn("mx-auto flex max-w-120 flex-col items-center text-center", className)}>
      <h2 className="text-4xl md:text-5xl">{t.rich("emptyTitle", { highlight })}</h2>

      <p className="mt-5 text-lg">{hasFilters ? t("emptyFiltered") : t("emptyJournal")}</p>

      {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
      {hasFilters && (
        <Link href="/journal" scroll={false} className={buttonStyles("outline", "mt-8")}>
          {t("clearFilters")}
        </Link>
      )}
    </div>
  );
}
