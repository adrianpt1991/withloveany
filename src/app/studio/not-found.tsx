import { useLocale } from "next-intl";
import { NotFoundContent } from "@/components/layout/not-found-content";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

// The studio's 404, for readers who open /studio and for unknown studio
// paths. It is the site's own 404, with the header and footer, so that /studio
// looks like any other missing page.
//
// The studio's stylesheet changes the body text and the accent color for its
// interface; .site-page (studio.css) gives this page the site's back. The
// language is the request's, the site's default, not the studio's.
export default function StudioNotFound() {
  const locale = useLocale();

  return (
    <div className="site-page" lang={locale}>
      <SiteHeader />
      <NotFoundContent />
      <SiteFooter />
    </div>
  );
}
