import { CheckIcon, CircleDashedIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import type { PostLanguage } from "@/lib/studio/post-summary";
import { cn } from "@/lib/utils";

type PostLocalesProps = {
  // In the site's order (en, es).
  languages: PostLanguage[];
  className?: string;
};

// The languages a post exists in, each with whether it is ready for the
// site: "EN ✓ · ES ◌" on screen, "Inglés (lista) y Español (incompleta)" for
// screen readers.
export async function PostLocales({ languages, className }: PostLocalesProps) {
  const locale = siteConfig.studioLocale;
  const [t, format] = await Promise.all([
    getTranslations({ locale, namespace: "Studio" }),
    getFormatter({ locale }),
  ]);

  return (
    <span className={cn("text-xs font-medium tracking-wide text-muted-foreground", className)}>
      <span aria-hidden="true" className="inline-flex items-center gap-1.5">
        {languages.map(({ locale: code, ready }, index) => (
          <span key={code} className="inline-flex items-center gap-0.5">
            {index > 0 && <span className="mr-1">·</span>}
            {code.toUpperCase()}
            {ready ? (
              <CheckIcon className="size-3" />
            ) : (
              <CircleDashedIcon className="size-3 text-terracotta" />
            )}
          </span>
        ))}
      </span>
      <span className="sr-only">
        {format.list(
          languages.map(({ locale: code, ready }) =>
            t("languageStatus", {
              language: t(`languages.${code}`),
              status: ready ? "ready" : "incomplete",
            }),
          ),
        )}
      </span>
    </span>
  );
}
