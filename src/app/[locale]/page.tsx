import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { Eyebrow } from "@/components/ui/eyebrow";

export default function Home() {
  const t = useTranslations("ComingSoon");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cocoa px-6 text-center text-ivory">
      <Eyebrow tone="inherit" className="text-sm tracking-[0.2em]">
        {t("eyebrow")}
      </Eyebrow>

      <h1 className="mt-4 font-script text-7xl leading-tight font-normal sm:text-8xl">Withlove</h1>
      <Eyebrow tone="inherit" className="mt-1 tracking-[0.4em]">
        {t("byline")}
      </Eyebrow>

      <Divider short aria-hidden="true" className="my-8" />

      <Eyebrow tone="inherit" className="leading-loose tracking-[0.4em]">
        {t.rich("tagline", { br: () => <br /> })}
      </Eyebrow>

      <p className="mt-8 max-w-md text-lg leading-relaxed text-linen">{t("intro")}</p>

      <ButtonLink
        href="https://www.youtube.com/@withloveany"
        target="_blank"
        rel="noopener noreferrer"
        variant="light"
        className="mt-10"
      >
        {t("youtube")}
      </ButtonLink>

      <p className="mt-12 font-script text-4xl text-brass">{t("signature")}</p>
    </main>
  );
}
