import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

// When a page calls notFound(), Next.js uses that page's metadata, so the 404
// title is defined here, as in the site's catch-all.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");

  return {
    title: t("metaTitle"),
    robots: { index: false },
  };
}

// Catches every unknown path under /studio (e.g. /studio/posts until it
// exists), so that studio/not-found.tsx renders it. The same for every role:
// there is nothing here to protect.
export default function StudioCatchAllPage() {
  notFound();
}
