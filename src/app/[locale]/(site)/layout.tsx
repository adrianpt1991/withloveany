import { LocalizedPathsProvider } from "@/components/layout/localized-paths-context";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

// The provider is a Client Component, but the header, the page and the footer
// it wraps stay Server Components: they reach it as children, already rendered
// on the server. It lets each page tell the header's language switcher where
// it lives in each locale (see localized-paths-context.tsx).
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <LocalizedPathsProvider>
      <SiteHeader />
      {children}
      <SiteFooter />
    </LocalizedPathsProvider>
  );
}
