import { PlusIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/studio/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// The hint's id is fixed: a page shows one button at most (the dashboard,
// the list's toolbar or the list's empty state).
const HINT_ID = "new-post-hint";

type NewPostButtonProps = {
  // Instead of "Nuevo artículo".
  label?: string;
  // For the wrapper, a flex column: the alignment of the button and its hint.
  className?: string;
};

// The button that creates an article. Until the editor exists (step 3.4) it
// is disabled. focusableWhenDisabled sets aria-disabled instead of disabled:
// the button stays reachable with Tab, so screen readers announce it with
// the hint below.
export async function NewPostButton({ label, className }: NewPostButtonProps) {
  const t = await getTranslations({ locale: siteConfig.studioLocale, namespace: "Studio.posts" });

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Button
        disabled
        focusableWhenDisabled
        aria-describedby={HINT_ID}
        className="data-disabled:cursor-not-allowed data-disabled:opacity-50"
      >
        <PlusIcon aria-hidden="true" />
        {label ?? t("newPost")}
      </Button>
      <p id={HINT_ID} className="text-sm text-muted-foreground">
        {t("newPostHint")}
      </p>
    </div>
  );
}
