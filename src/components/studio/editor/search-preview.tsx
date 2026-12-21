"use client";

import { useTranslations } from "next-intl";
import type { Locale } from "next-intl";
import Image from "next/image";
import { siteConfig, titleTemplate } from "@/config/site";

type SearchPreviewProps = {
  // The site's origin, such as https://withloveany.com.
  siteUrl: string;
  // The journal's path in the translation's language: /journal or
  // /es/journal.
  journalPath: string;
  // null while the article has no slug of its own.
  slug: string | null;
  // What the site will put in <title> and in the meta description, before
  // the template: the SEO texts, or the title and the excerpt.
  title: string;
  description: string;
  lang: Locale;
};

// How the article could look as a Google result: the site, the address, the
// title and the description. Approximate: Google cuts by width, not by
// characters, and sometimes writes its own description.
export function SearchPreview({
  siteUrl,
  journalPath,
  slug,
  title,
  description,
  lang,
}: SearchPreviewProps) {
  const t = useTranslations("Studio.posts.editor.seo.preview");
  // Google shows the address as the host and the path's parts:
  // withloveany.com › es › journal › mesa-de-otono.
  const address = [
    new URL(siteUrl).host,
    ...journalPath.split("/").filter(Boolean),
    slug ?? "…",
  ].join(" › ");

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{t("label")}</p>
      <div lang={lang} className="flex flex-col gap-1 rounded-lg border border-border p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted">
            {/* An SVG needs no resizing: unoptimized serves it as it is. */}
            <Image src="/icon.svg" alt="" width={18} height={18} unoptimized />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm">{siteConfig.name}</span>
            <span className="truncate text-xs text-muted-foreground">{address}</span>
          </div>
        </div>
        {/* Google cuts a long title at one line, and a long description at
            two: line-clamp does the same here, by width. */}
        <p className="mt-1 line-clamp-1 text-xl leading-snug">
          {titleTemplate.replace("%s", title || t("untitled"))}
        </p>
        {description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">{t("noDescription")}</p>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{t("hint")}</p>
    </div>
  );
}
