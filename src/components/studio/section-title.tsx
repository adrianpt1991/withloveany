"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { findSection } from "./nav-items";

// The page title, in the header: the name of the section the user is in.
// The header belongs to the layout, which does not know the page and does
// not render again on navigation, so the title follows the path in the
// browser. The only Cormorant in the studio.
export function SectionTitle() {
  const t = useTranslations("Studio.nav");
  const section = findSection(usePathname());

  return (
    <h1 className="truncate font-display text-2xl leading-tight font-medium md:text-3xl">
      {section && t(section.label)}
    </h1>
  );
}
