import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { SiteSettingsForm } from "@/components/studio/settings/site-settings-form";
import { SEASONS, siteConfig } from "@/config/site";
import { requireRole } from "@/lib/auth/session";
import { getStudioSiteSettings } from "@/lib/studio/site-settings";
import { getSeasons } from "@/lib/taxonomy";
import { siteSettingsValues } from "@/lib/validation/site-settings";

// The site settings: the active season, the social links, the featured
// video and the language switcher. Admins only: they change every page of
// the site. The settings themselves are a single row (site_settings); until
// it is first saved, the form shows the defaults in src/config/site.ts.
// See ../layout.tsx for why the page has its own <Suspense>.
export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  await requireRole("admin", "/studio/settings");

  const locale = siteConfig.studioLocale;
  const [settings, seasons, t] = await Promise.all([
    getStudioSiteSettings(),
    getSeasons(locale),
    getTranslations({ locale, namespace: "Studio.siteSettings" }),
  ]);

  // All four seasons, in calendar order, named in the studio's language, or
  // by their key if a name is missing.
  const names = new Map(seasons.map((season) => [season.key, season.name]));
  const seasonOptions = SEASONS.map((key) => ({ key, name: names.get(key) ?? key }));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <p className="text-sm text-muted-foreground">{t("intro")}</p>
      <SiteSettingsForm defaults={siteSettingsValues(settings)} seasons={seasonOptions} />
    </div>
  );
}
