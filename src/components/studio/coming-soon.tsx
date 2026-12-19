import { HourglassIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";

// The body of the studio's sections that are not built yet. The section's
// name is already in the header.
export async function ComingSoon() {
  const t = await getTranslations({
    locale: siteConfig.studioLocale,
    namespace: "Studio.comingSoon",
  });

  return (
    <section className="flex flex-col items-center rounded-lg border border-dashed px-6 py-16 text-center">
      <HourglassIcon aria-hidden="true" className="size-6 text-muted-foreground" />
      <h2 className="mt-4 text-lg">{t("title")}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t("description")}</p>
    </section>
  );
}
