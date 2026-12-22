import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { cn } from "@/lib/utils";

type SeasonColorsPreviewProps = { accent: string; className?: string };

// How the site looks with an accent color that is not saved yet, with the
// site's own components and fonts.
//
// The style sets --season-accent on this box, so only what is inside it takes
// the color: the studio around it, and the site, keep theirs. .site-page
// (studio.css) gives the box the site's text and accent, which shadcn's
// replace in the studio.
//
// A picture of the site, not a part of the page: nothing in it can be
// clicked or focused, and screen readers skip it. The link looks as it does
// under the mouse, and the button as with the keyboard focus, because that is
// when each one shows the accent; the section's description says so.
export function SeasonColorsPreview({ accent, className }: SeasonColorsPreviewProps) {
  const t = useTranslations("Studio.siteSettings.colors.preview");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-sm font-medium">{t("label")}</p>
      <div
        aria-hidden="true"
        className="site-page pointer-events-none flex flex-1 flex-col items-center justify-center rounded-lg border bg-ivory px-4 py-8 text-center text-base text-espresso select-none"
        style={{ "--season-accent": accent } as CSSProperties}
      >
        <Eyebrow tone="accent">{t("eyebrow")}</Eyebrow>
        <p className="mt-2 font-display text-3xl leading-tight font-medium">
          {t.rich("title", { highlight })}
        </p>
        <span className="mt-4 text-accent underline decoration-brass underline-offset-4">
          {t("link")}
        </span>
        <span
          className={buttonStyles(
            "primary",
            "mt-6 outline-2 outline-offset-3 outline-(--season-accent)",
          )}
        >
          {t("button")}
        </span>
      </div>
    </div>
  );
}
