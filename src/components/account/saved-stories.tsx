import { useTranslations } from "next-intl";
import { buttonStyles } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const TITLE_ID = "saved-stories-title";

// The reader's saved stories. Saving arrives in phase 4: until then, an empty
// state that says so. It reads no data, so it is part of the static shell.
export function SavedStories({ className }: { className?: string }) {
  const t = useTranslations("Account.saved");

  return (
    <section aria-labelledby={TITLE_ID} className={cn("border-t border-sand", className)}>
      <h2 id={TITLE_ID} className="text-center text-4xl md:text-5xl">
        {t.rich("title", { highlight })}
      </h2>

      <div className="mx-auto mt-10 flex max-w-xl flex-col items-center border border-sand bg-linen px-6 py-12 text-center md:px-12">
        <BookmarkIcon />
        <Eyebrow tone="accent" className="mt-5">
          {t("comingSoon")}
        </Eyebrow>
        <p className="mt-3 font-display text-2xl text-espresso">{t("emptyTitle")}</p>
        <p className="mt-3 max-w-sm text-lg">{t("emptyText")}</p>

        {/* The localized Link keeps the /es prefix; ButtonLink uses next/link and would not. */}
        <Link href="/journal" className={buttonStyles("outline", "mt-8")}>
          {t("browse")}
        </Link>
      </div>
    </section>
  );
}

// A thin bookmark, drawn like the site's other line icons. Decorative.
function BookmarkIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="round"
      className="size-8 text-brass"
    >
      <path d="M6.5 3.5h11v17L12 16.5l-5.5 4v-17Z" />
    </svg>
  );
}
