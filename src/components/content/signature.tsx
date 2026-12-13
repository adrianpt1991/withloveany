import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

// "With love, Any" in the script font, as at the end of Any's videos. It
// closes every article and the About page. It is the brand's English sign-off
// in every locale, so lang="en" lets screen readers pronounce it on /es too.
export function Signature({ className }: { className?: string }) {
  const t = useTranslations("Footer");

  return (
    <p
      lang="en"
      className={cn(
        "font-script text-[2.5rem] leading-tight text-accent md:text-[3.5rem]",
        className,
      )}
    >
      {t("signature")}
    </p>
  );
}
