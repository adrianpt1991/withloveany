import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";

// When a page calls notFound(), Next.js uses that page's metadata, not the
// metadata of a nested not-found.tsx, so the 404 title is defined here.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");

  return {
    title: `${t("metaTitle")} · ${siteConfig.name}`,
    robots: { index: false },
  };
}

// Catches every unknown path inside a locale (e.g. /journal/x or /es/nothing)
// so that (site)/not-found.tsx renders it with the header and footer.
export default function CatchAllPage() {
  notFound();
}
