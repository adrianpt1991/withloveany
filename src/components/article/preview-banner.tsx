import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { siteConfig } from "@/config/site";
import type { PostStatus } from "@/lib/content/types";
import { BackToEditorLink } from "./back-to-editor-link";

type PreviewBannerProps = {
  postId: string;
  status: PostStatus;
};

// The bar above an article in the studio's preview: "Vista previa ·
// Borrador", and the way back to the editor. Sticky: it sits under the
// site's header, and stays at the top of the window while the article
// scrolls under it.
//
// It speaks to Any, not to readers: in the studio's language, whatever the
// article's, and marked with lang so a screen reader pronounces it right.
export async function PreviewBanner({ postId, status }: PreviewBannerProps) {
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio" });

  return (
    <aside
      lang={siteConfig.studioLocale}
      aria-label={t("preview.label")}
      className="sticky top-0 z-30 bg-cocoa text-ivory"
    >
      <Container className="flex items-center justify-between gap-4">
        <p className={eyebrowStyles("inherit")}>
          {t("preview.label")} · {t(`postStatus.${status}`)}
        </p>
        {/* min-h-11: a 44 px touch area. */}
        <BackToEditorLink
          href={`/studio/posts/${postId}`}
          className={eyebrowStyles(
            "inherit",
            "inline-flex min-h-11 items-center underline decoration-brass-light underline-offset-4 transition-colors hover:text-brass-light",
          )}
        >
          {t("preview.backToEditor")}
        </BackToEditorLink>
      </Container>
    </aside>
  );
}
