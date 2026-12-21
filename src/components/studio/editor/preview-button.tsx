"use client";

import { EyeIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useId, useRef } from "react";
import { Button } from "@/components/studio/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/studio/ui/tooltip";
import type { PostStatus } from "@/lib/content/types";
import type { SaveIndicator } from "./save-state";

type PreviewButtonProps = {
  // The preview of this translation: /preview/[id] or /es/preview/[id].
  href: string;
  postId: string;
  status: PostStatus;
  // The editor's save status (useTranslationSaver), and how to ask it to
  // save now.
  indicator: SaveIndicator;
  requestSave: () => void;
};

// "Vista previa": the article as the site will show it, in another tab. The
// preview shows what is saved, so the changes are saved first:
// - with nothing to save (or after a conflict, which nothing here can
//   save), it opens at once;
// - a draft or a scheduled article saves, then opens: readers see neither
//   yet;
// - a published article with changes cannot: saving would publish them.
//   Any updates it first ("Actualizar"), on purpose.
//
// Each article has a tab of its own, by name: pressing again reloads it
// instead of opening another.
export function PreviewButton({
  href,
  postId,
  status,
  indicator,
  requestSave,
}: PreviewButtonProps) {
  const t = useTranslations("Studio.posts.editor.preview");
  // The tab opened by the last click, while it waits for the save.
  const pendingTab = useRef<Window | null>(null);
  const reasonId = useId();
  const target = `preview-${postId}`;

  const hasChanges = indicator === "unsaved" || indicator === "saving" || indicator === "error";
  const blocked = status === "published" && hasChanges;

  // Follows the save that the click asked for. An Effect Event: it reads
  // this render's href and requestSave without restarting the effect.
  const followSave = useEffectEvent((current: SaveIndicator) => {
    const tab = pendingTab.current;
    if (!tab) {
      return;
    }
    if (current === "saved") {
      pendingTab.current = null;
      tab.location.href = href;
    } else if (current === "error" || current === "conflict") {
      // The editor shows what went wrong. The tab has nothing to show.
      pendingTab.current = null;
      tab.close();
    } else if (current === "unsaved") {
      // Any typed while it saved: those changes too.
      requestSave();
    }
  });

  useEffect(() => {
    followSave(indicator);
  }, [indicator]);

  function open() {
    if (blocked) {
      return;
    }
    if (!hasChanges) {
      window.open(href, target);
      return;
    }
    // The tab opens now, during the click, empty, and gets its address once
    // the save ends. A browser only lets a page open a tab in answer to a
    // click: opened after waiting for the save, it would be blocked as a
    // pop-up.
    const tab = window.open("", target);
    if (!tab) {
      return;
    }
    pendingTab.current = tab;
    requestSave();
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            onClick={open}
            // Disabled, but still reachable with the mouse and the
            // keyboard, so its tooltip can say why.
            disabled={blocked}
            focusableWhenDisabled
            aria-label={t("open")}
            aria-describedby={blocked ? reasonId : undefined}
            className="data-disabled:opacity-50"
          />
        }
      >
        <EyeIcon aria-hidden="true" />
        <span className="hidden sm:inline">{t("open")}</span>
      </TooltipTrigger>
      <TooltipContent>{blocked ? t("publishedUnsaved") : t("open")}</TooltipContent>
      {blocked && (
        <span id={reasonId} className="sr-only">
          {t("publishedUnsaved")}
        </span>
      )}
    </Tooltip>
  );
}
