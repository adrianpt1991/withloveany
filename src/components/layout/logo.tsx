import { useTranslations } from "next-intl";
import { eyebrowStyles } from "@/components/ui/eyebrow";

export function Logo() {
  const t = useTranslations("Header");

  return (
    <>
      <span className="font-script text-[38px] leading-none font-normal lg:text-[54px]">
        Withlove
      </span>
      <span className={eyebrowStyles("muted", "mt-1 pl-[0.42em] text-[11px] tracking-[0.42em]")}>
        {t("byline")}
      </span>
    </>
  );
}
