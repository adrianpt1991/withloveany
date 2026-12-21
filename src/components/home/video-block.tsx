import { getTranslations } from "next-intl/server";
import { YoutubeEmbed } from "@/components/content/youtube-embed";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlightOnDark } from "@/components/ui/highlight";
import { getSiteSettings } from "@/lib/site-settings";

const TITLE_ID = "video-block-title";

// The featured YouTube video (the site settings), on a cocoa section, with
// a link to the channel.
export async function VideoBlock() {
  const t = await getTranslations("Home.video");
  const { featuredVideoId, social } = await getSiteSettings();

  return (
    // The global focus ring takes the seasonal accent, which is hard to see
    // on cocoa. This rule turns it brass for everything inside, including
    // the play button of YoutubeEmbed.
    <section
      aria-labelledby={TITLE_ID}
      className="bg-cocoa py-14 text-sand md:py-24 [&_:focus-visible]:outline-brass-light"
    >
      <Container className="grid gap-10 md:grid-cols-[7fr_5fr] md:items-center md:gap-16">
        <YoutubeEmbed videoId={featuredVideoId} />

        <div>
          <Eyebrow tone="inherit">{t("eyebrow")}</Eyebrow>

          <h2 id={TITLE_ID} className="mt-4 text-[2rem] text-ivory md:text-[2.625rem]">
            {t.rich("title", { highlight: highlightOnDark })}
          </h2>

          <p className="mt-5 text-lg">{t("intro")}</p>

          {social.youtube && (
            <a
              href={social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles("light", "mt-8 w-full md:w-auto")}
            >
              {t("cta")}
            </a>
          )}
        </div>
      </Container>
    </section>
  );
}
