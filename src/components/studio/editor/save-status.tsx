"use client";

import {
  CheckIcon,
  CircleAlertIcon,
  CircleDotIcon,
  LoaderCircleIcon,
  type LucideIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/studio/ui/button";
import { cn } from "@/lib/utils";
import type { SaveIndicator } from "./save-state";

const ICONS: Record<SaveIndicator, LucideIcon> = {
  saved: CheckIcon,
  saving: LoaderCircleIcon,
  unsaved: CircleDotIcon,
  error: CircleAlertIcon,
  conflict: TriangleAlertIcon,
};

type SaveStatusProps = {
  indicator: SaveIndicator;
  // Shown as "Reintentar" when given.
  onRetry?: () => void;
};

// Whether the text is saved: always in view, at the end of the toolbar. On
// narrow screens only the icon shows; screen readers still get the words.
export function SaveStatus({ indicator, onRetry }: SaveStatusProps) {
  const t = useTranslations("Studio.posts.editor.save");
  const Icon = ICONS[indicator];
  const problem = indicator === "error" || indicator === "conflict";

  return (
    <div className="flex items-center gap-1">
      {/* role="status": a screen reader reads each new state, without
          moving the focus or interrupting what it is reading. */}
      <div
        role="status"
        className={cn(
          "flex items-center gap-1.5 text-sm text-muted-foreground",
          problem && "text-destructive",
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn("size-4", indicator === "saving" && "motion-safe:animate-spin")}
        />
        <span className="sr-only sm:not-sr-only">{t(`status.${indicator}`)}</span>
      </div>
      {onRetry && (
        <Button variant="link" size="sm" onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </div>
  );
}
