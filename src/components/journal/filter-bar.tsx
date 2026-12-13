import { useLocale, useTranslations } from "next-intl";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { getPathname, Link } from "@/i18n/navigation";
import type { LocalizedSeason, LocalizedTerm } from "@/lib/content/types";
import { journalQuery, type JournalFilters } from "@/lib/journal-filters";
import { cn } from "@/lib/utils";
import { FilterSelect } from "./filter-select";

function pillStyles(isActive: boolean) {
  return eyebrowStyles(
    "inherit",
    cn(
      "flex min-h-11 items-center border px-5 text-[0.8125rem] tracking-[0.2em] whitespace-nowrap transition-colors",
      isActive
        ? "border-espresso bg-espresso text-ivory"
        : "border-brass/50 text-espresso hover:border-espresso",
    ),
  );
}

function toOption(term: LocalizedTerm) {
  return { value: term.key, label: term.name };
}

type FilterBarProps = {
  filters: JournalFilters;
  // In calendar order, after the "All" pill.
  seasons: LocalizedSeason[];
  rooms: LocalizedTerm[];
  categories: LocalizedTerm[];
  className?: string;
};

// The season pills are links to the filtered journal. The selects apply
// their change at once (see FilterSelect), reading both values from the form.
//
// From md, the pills and the selects share one row when they fit, as in the
// desktop mockup. When they don't (tablets, Spanish names), the selects move
// to a second row together, so room and category always stay side by side.
export function FilterBar({ filters, seasons, rooms, categories, className }: FilterBarProps) {
  const t = useTranslations("Journal");
  const locale = useLocale();

  // "All" (no season) first, then every season.
  const pills = [
    { season: undefined, label: t("allSeasons") },
    ...seasons.map((season) => ({ season: season.key, label: season.name })),
  ];

  return (
    <div
      className={cn(
        "flex flex-col gap-5 border-y border-sand py-5",
        "md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6",
        className,
      )}
    >
      {/* On mobile the pills scroll sideways, edge to edge. The vertical
          padding keeps their focus ring clear of the scroll area's edge. */}
      <nav
        aria-label={t("seasonFilter")}
        className="-mx-5 -my-2 overflow-x-auto px-5 py-2 md:m-0 md:overflow-visible md:p-0"
      >
        <ul className="flex gap-2.5">
          {pills.map(({ season, label }) => {
            const isActive = season === filters.season;

            return (
              <li key={season ?? "all"}>
                {/* Each pill keeps the room and category, and only changes the season. */}
                <Link
                  href={{ pathname: "/journal", query: journalQuery({ ...filters, season }) }}
                  aria-current={isActive ? "page" : undefined}
                  scroll={false}
                  className={pillStyles(isActive)}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form
        method="get"
        action={getPathname({ locale, href: "/journal" })}
        className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-4"
      >
        {/* Keeps the active season when the form is submitted. */}
        {filters.season && <input type="hidden" name="season" value={filters.season} />}

        <FilterSelect
          name="room"
          label={t("room")}
          allLabel={t("allRooms")}
          options={rooms.map(toOption)}
          value={filters.room ?? ""}
        />
        <FilterSelect
          name="category"
          label={t("category")}
          allLabel={t("allCategories")}
          options={categories.map(toOption)}
          value={filters.category ?? ""}
        />
      </form>
    </div>
  );
}

// The filter bar while the journal loads: the same frame and row layout, with
// five pills ("All" and the four seasons) and two labelled selects.
export function FilterBarSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-col gap-5 border-y border-sand py-5 motion-safe:animate-pulse",
        "md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-6",
        className,
      )}
    >
      <div className="flex gap-2.5 overflow-hidden">
        <div className="h-11 w-16 shrink-0 bg-linen" />
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-11 w-28 shrink-0 bg-linen" />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:flex md:items-center md:gap-4">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
            <div className="flex h-5 items-center">
              <div className="h-3 w-14 bg-linen" />
            </div>
            <div className="h-11 w-full bg-linen md:w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}
