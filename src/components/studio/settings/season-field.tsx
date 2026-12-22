import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import type { Season } from "@/config/site";
import type { SiteSettingsErrors } from "@/lib/validation/site-settings";

export type SeasonOption = { key: Season; name: string };

type SeasonFieldProps = {
  id: string;
  seasons: SeasonOption[];
  // The defaults: the saved season and year, or what the form last sent.
  season: string;
  year: string;
  errors: SiteSettingsErrors;
};

// The active season, one of four cards, each with its accent colors, and
// its year. Native radio buttons: the arrow keys move between them, and they
// work before React has loaded.
export function SeasonField({ id, seasons, season, year, errors }: SeasonFieldProps) {
  const t = useTranslations("Studio.siteSettings.season");

  return (
    <div className="flex flex-col gap-6">
      <fieldset
        aria-describedby={errors.activeSeason ? `${id}-season-error` : undefined}
        className="flex flex-col gap-3"
      >
        <legend className="mb-3 text-sm font-medium">{t("legend")}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {seasons.map((option) => (
            <label
              key={option.key}
              className="flex cursor-pointer flex-col gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 has-checked:border-primary has-checked:ring-1 has-checked:ring-primary"
            >
              <span className="flex items-center gap-2">
                {/* Espresso, the studio's primary color, when checked. */}
                <input
                  type="radio"
                  name="activeSeason"
                  value={option.key}
                  defaultChecked={option.key === season}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="font-medium">{option.name}</span>
              </span>
              {/* The season's own colors, from SeasonStyles: data-season
                  gives this span the season's --season-accent variables,
                  whatever the season of the page. Decorative: the name says
                  which season it is. */}
              <span data-season={option.key} aria-hidden="true" className="flex gap-1.5">
                <span className="h-6 flex-1 rounded-md bg-(--season-accent)" />
                <span className="h-6 flex-1 rounded-md bg-(--season-accent-soft) ring-1 ring-foreground/10 ring-inset" />
              </span>
            </label>
          ))}
        </div>
        <FieldError id={`${id}-season-error`} error={errors.activeSeason} />
      </fieldset>

      <p className="flex items-start gap-2 text-sm">
        <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {t("warning")}
      </p>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-year`} className="text-sm font-medium">
          {t("year")}
        </label>
        {/* Text, not type="number": the browser would check the number with
            its own message, in its own language, before the action does. */}
        <Input
          id={`${id}-year`}
          name="activeSeasonYear"
          defaultValue={year}
          inputMode="numeric"
          autoComplete="off"
          className="w-28"
          aria-invalid={errors.activeSeasonYear ? true : undefined}
          aria-describedby={[`${id}-year-hint`, errors.activeSeasonYear && `${id}-year-error`]
            .filter(Boolean)
            .join(" ")}
        />
        <p id={`${id}-year-hint`} className="text-sm text-muted-foreground">
          {t("yearHint")}
        </p>
        <FieldError id={`${id}-year-error`} error={errors.activeSeasonYear} />
      </div>
    </div>
  );
}
