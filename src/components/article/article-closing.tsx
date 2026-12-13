import { useTranslations } from "next-intl";
import { Signature } from "@/components/content/signature";
import { SocialLinks } from "@/components/content/social-links";
import { Eyebrow } from "@/components/ui/eyebrow";

// The end of the article text: the signature and the author box. It uses the
// same 640 px column as the rich text above it.
export function ArticleClosing() {
  const t = useTranslations("Article");

  return (
    <div className="mx-auto max-w-160">
      <Signature className="mt-12" />

      <aside className="mt-12 bg-linen p-6 md:p-8">
        <Eyebrow>{t("writtenBy")}</Eyebrow>
        <p className="mt-2 font-display text-2xl leading-tight">{t("authorName")}</p>
        <p className="mt-2">{t("authorBio")}</p>

        <SocialLinks className="mt-1" />
      </aside>
    </div>
  );
}
