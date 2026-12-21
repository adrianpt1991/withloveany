"use client";

import { CheckIcon, CircleAlertIcon, CircleDashedIcon, LoaderCircleIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { useEditorSave } from "@/components/studio/editor/editor-save-context";
import { Button } from "@/components/studio/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/studio/ui/dialog";
import { useToastManager } from "@/components/studio/ui/toast";
import { type PublishPostState, publishPost } from "@/lib/studio/publish-actions";
import type { ChecklistItem, PublishChecklist } from "@/lib/studio/publish-checklist";

type PublishDialogProps = {
  postId: string;
  // Computed by the page, on the server, from the article as saved.
  checklist: PublishChecklist;
  // The season's name, in the studio's language; null for all year.
  seasonName: string | null;
};

// "Publicar…" on a draft's page: a dialog with the checklist, and the
// button that publishes, disabled while something is missing. The action
// checks the list again on the server.
//
// Opening it saves the editor's changes first, then asks the server for the
// page again: the checklist the page computed may predate Any's last
// keystrokes, since autosaves do not render the page again.
export function PublishDialog({ postId, checklist, seasonName }: PublishDialogProps) {
  const t = useTranslations("Studio.posts.publish");
  const router = useRouter();
  const saveEditor = useEditorSave();
  const [checking, startChecking] = useTransition();
  const [saveFailed, setSaveFailed] = useState(false);

  function handleOpenChange(open: boolean) {
    if (!open) {
      return;
    }
    setSaveFailed(false);
    // A transition: `checking` stays true while it runs, until the page
    // the refresh asks for is on screen, with its new checklist.
    startChecking(async () => {
      const saved = await saveEditor();
      // After an await, updates need their own startTransition to belong
      // to the transition.
      startChecking(() => {
        setSaveFailed(!saved);
        router.refresh();
      });
    });
  }

  const blocked = checking || saveFailed || !checklist.canPublish;

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>{t("trigger")}</DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        {checking ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <LoaderCircleIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            {t("checking")}
          </p>
        ) : saveFailed ? (
          <p role="alert" className="text-destructive">
            {t("saveFailed")}
          </p>
        ) : (
          <Checklist checklist={checklist} seasonName={seasonName} />
        )}

        {/* Inside the dialog's content, which only exists while it is open:
            each time it opens, the form starts again, without the last
            attempt's error. */}
        <PublishForm
          postId={postId}
          blocked={blocked}
          showBlocked={!checking && !saveFailed && !checklist.canPublish}
        />
      </DialogContent>
    </Dialog>
  );
}

function Checklist({ checklist, seasonName }: Omit<PublishDialogProps, "postId">) {
  const t = useTranslations("Studio.posts");
  const format = useFormatter();

  function label(item: ChecklistItem): string {
    switch (item.key) {
      case "english":
        return item.state === "ok"
          ? t("publish.items.englishReady")
          : t("publish.items.englishMissing", {
              fields: format.list(
                item.missing.map((field) => t(`translations.fields.${field}`)),
                { type: "conjunction" },
              ),
            });
      case "cover":
        return t(item.state === "ok" ? "publish.items.coverReady" : "publish.items.coverMissing");
      case "season":
        return item.allYear || seasonName === null
          ? t("publish.items.allYear")
          : t("publish.items.season", { name: seasonName });
      case "category":
        return t(
          item.state === "ok" ? "publish.items.categoryReady" : "publish.items.categoryMissing",
        );
      case "rooms":
        return t(item.state === "ok" ? "publish.items.roomsReady" : "publish.items.roomsMissing");
      case "translation":
        return t(
          item.state === "ok"
            ? "publish.items.translationReady"
            : "publish.items.translationWarning",
          { locale: item.locale },
        );
    }
  }

  return (
    <ul className="flex flex-col gap-3">
      {checklist.items.map((item) => (
        <li
          key={item.key === "translation" ? `translation-${item.locale}` : item.key}
          className="flex items-start gap-2.5"
        >
          {/* The words say it all ("Falta…", "no está lista"): the icons
              only repeat it for the eye. Terracotta, as in the language
              tabs, for what needs attention. */}
          {item.state === "ok" ? (
            <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          ) : item.state === "missing" ? (
            <CircleDashedIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-terracotta"
            />
          ) : (
            <CircleAlertIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-terracotta"
            />
          )}
          <span>{label(item)}</span>
        </li>
      ))}
    </ul>
  );
}

type PublishFormProps = {
  postId: string;
  // The button stays disabled: something is missing, or not known yet.
  blocked: boolean;
  // Says why: something is missing.
  showBlocked: boolean;
};

function PublishForm({ postId, blocked, showBlocked }: PublishFormProps) {
  const t = useTranslations("Studio.posts.publish");
  const { add } = useToastManager();
  // The action, and a toast when it works. Once published, the page renders
  // again without this dialog, which belongs to drafts: the toast lives in
  // the studio's frame, and stays.
  const [state, formAction, pending] = useActionState(
    async (previousState: PublishPostState, formData: FormData) => {
      const result = await publishPost(previousState, formData);
      if (result === null) {
        add({ title: t("published") });
      }
      return result;
    },
    null,
  );

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="expectedStatus" value="draft" />

      {state?.error && (
        <p role="alert" className="text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}
      {showBlocked && <p className="text-muted-foreground">{t("blocked")}</p>}

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />} disabled={pending}>
          {t("cancel")}
        </DialogClose>
        <Button type="submit" disabled={blocked || pending}>
          {pending ? t("pending") : t("confirm")}
        </Button>
      </DialogFooter>
    </form>
  );
}
