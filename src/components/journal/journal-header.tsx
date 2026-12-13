import { useTranslations } from "next-intl";
import { highlight } from "@/components/ui/highlight";

// The journal's title and intro. The page and its loading skeleton share it,
// so the real title shows at once and stays in place when the posts arrive.
export function JournalHeader() {
  const t = useTranslations("Journal");

  return (
    <header className="mx-auto max-w-160 text-center">
      <h1 className="text-[2.625rem] md:text-6xl">{t.rich("title", { highlight })}</h1>
      <p className="mt-5 text-lg md:text-xl">{t("intro")}</p>
    </header>
  );
}
