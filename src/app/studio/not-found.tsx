import { NotFoundContent } from "@/components/layout/not-found-content";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

// The studio's 404, for readers who open /studio and for unknown studio
// paths. It is the site's own 404, with the header and footer, so that /studio
// looks like any other missing page.
export default function StudioNotFound() {
  return (
    <>
      <SiteHeader />
      <NotFoundContent />
      <SiteFooter />
    </>
  );
}
