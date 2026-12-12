import { useTranslations } from "next-intl";
import { Eyebrow, eyebrowStyles } from "@/components/ui/eyebrow";
import { activeSocialPlatforms, siteConfig } from "@/config/site";

// The end of the article text: the signature and the author box. It uses the
// same 640 px column as the rich text above it.
export function ArticleClosing() {
  const t = useTranslations("Article");
  const tFooter = useTranslations("Footer");

  return (
    <div className="mx-auto max-w-160">
      <p className="mt-12 font-script text-[2.5rem] leading-tight text-accent md:text-[3.5rem]">
        {tFooter("signature")}
      </p>

      <aside className="mt-12 bg-linen p-6 md:p-8">
        <Eyebrow>{t("writtenBy")}</Eyebrow>
        <p className="mt-2 font-display text-2xl leading-tight">{t("authorName")}</p>
        <p className="mt-2">{t("authorBio")}</p>

        {activeSocialPlatforms.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {activeSocialPlatforms.map((platform) => (
              <li key={platform}>
                <a
                  href={siteConfig.social[platform]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={eyebrowStyles("accent", "transition-colors hover:text-espresso")}
                >
                  {tFooter(platform)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
