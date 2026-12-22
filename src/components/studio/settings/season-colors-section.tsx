import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/studio/ui/badge";
import { type Season, siteConfig } from "@/config/site";
import type { StudioSeasonThemes } from "@/lib/studio/season-themes";
import { SeasonColorsForm } from "./season-colors-form";
import type { SeasonOption } from "./season-field";
import { SettingsSection } from "./settings-section";

type SeasonColorsSectionProps = StudioSeasonThemes & {
  seasons: SeasonOption[];
  activeSeason: Season;
};

// The accent colors of the four seasons. Each season is a form of its own,
// saved apart from the others and from the rest of the settings.
export async function SeasonColorsSection({
  seasons,
  activeSeason,
  themes,
  customized,
}: SeasonColorsSectionProps) {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.siteSettings.colors",
  });

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      <p className="mb-2 text-sm text-muted-foreground">{t("preview.note")}</p>
      <div className="divide-y">
        {seasons.map(({ key, name }) => {
          const headingId = `season-colors-${key}`;
          return (
            <section key={key} aria-labelledby={headingId} className="py-6 first:pt-4 last:pb-2">
              <div className="mb-4 flex items-center gap-2">
                <h3 id={headingId} className="text-sm">
                  {name}
                </h3>
                {key === activeSeason && <Badge variant="secondary">{t("active")}</Badge>}
              </div>
              <SeasonColorsForm
                season={key}
                name={name}
                saved={themes[key]}
                customized={customized.includes(key)}
              />
            </section>
          );
        })}
      </div>
    </SettingsSection>
  );
}
