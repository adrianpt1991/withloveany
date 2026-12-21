"use client";

import { CheckIcon, CircleAlertIcon, CircleDashedIcon, LoaderCircleIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useActionState, useId, useState, useTransition } from "react";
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
import { Input } from "@/components/studio/ui/input";
import { useToastManager } from "@/components/studio/ui/toast";
import { siteConfig } from "@/config/site";
import {
  type PublishPostState,
  publishPost,
  type SchedulePostState,
  schedulePost,
} from "@/lib/studio/publish-actions";
import type { ChecklistItem, PublishChecklist } from "@/lib/studio/publish-checklist";
import { type Day, startOfLocalDay, timeZoneCity } from "@/lib/studio/schedule";

type PublishDialogProps = {
  postId: string;
  // Which button and dialog:
  // - "draft": "Publicar…" on a draft, to publish it now or schedule it;
  // - "publishNow": "Publicar ahora" on a scheduled article;
  // - "reschedule": "Cambiar fecha" on a scheduled article.
  variant: "draft" | "publishNow" | "reschedule";
  // Computed by the page, on the server, from the article as saved.
  checklist: PublishChecklist;
  // The season's name, in the studio's language; null for all year.
  seasonName: string | null;
  // The first day that can be chosen, tomorrow in the site's time zone.
  // The page computes it on the server: the browser's clock and time zone
  // may say otherwise.
  minDay: Day;
  // For "reschedule": the day the article is scheduled for, to start from.
  scheduledDay?: Day;
};

// Publishing or scheduling an article, from its page: a dialog with the
// checklist, and the button that publishes or schedules, disabled while
// something is missing. The actions check the list again on the server.
//
// Opening it saves the editor's changes first, then asks the server for the
// page again: the checklist the page computed may predate Any's last
// keystrokes, since autosaves do not render the page again. "Cambiar fecha"
// only asks for the page: it changes the day, not the text, and the
// changes to a scheduled article wait for "Actualizar", as always.
export function PublishDialog({
  postId,
  variant,
  checklist,
  seasonName,
  minDay,
  scheduledDay,
}: PublishDialogProps) {
  const t = useTranslations("Studio.posts.publish");
  const router = useRouter();
  const saveEditor = useEditorSave();
  // Controlled, so the form can close it once it worked: after "Cambiar
  // fecha", the page renders again with the same dialog.
  const [open, setOpen] = useState(false);
  const [checking, startChecking] = useTransition();
  const [saveFailed, setSaveFailed] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      return;
    }
    setSaveFailed(false);
    // A transition: `checking` stays true while it runs, until the page
    // the refresh asks for is on screen, with its new checklist.
    startChecking(async () => {
      const saved = variant === "reschedule" || (await saveEditor());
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant={variant === "reschedule" ? "outline" : "default"} />}>
        {t(`${variant}.trigger`)}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t(`${variant}.title`)}</DialogTitle>
          <DialogDescription>{t(`${variant}.description`)}</DialogDescription>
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
            attempt's choices or error. */}
        <PublishForm
          postId={postId}
          variant={variant}
          minDay={minDay}
          scheduledDay={scheduledDay}
          blocked={blocked}
          showBlocked={!checking && !saveFailed && !checklist.canPublish}
          onDone={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function Checklist({
  checklist,
  seasonName,
}: Pick<PublishDialogProps, "checklist" | "seasonName">) {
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

type PublishFormProps = Pick<
  PublishDialogProps,
  "postId" | "variant" | "minDay" | "scheduledDay"
> & {
  // The button stays disabled: something is missing, or not known yet.
  blocked: boolean;
  // Says why: something is missing.
  showBlocked: boolean;
  // It worked: the dialog closes.
  onDone: () => void;
};

// What either action may answer.
type PublishFormState = PublishPostState | SchedulePostState;

function PublishForm({
  postId,
  variant,
  minDay,
  scheduledDay,
  blocked,
  showBlocked,
  onDone,
}: PublishFormProps) {
  const t = useTranslations("Studio.posts");
  const format = useFormatter();
  const { add } = useToastManager();
  const id = useId();
  // Publish now, or on a day: Any chooses on a draft. Tomorrow, to start
  // with, or the day it is scheduled for.
  const [mode, setMode] = useState<"now" | "schedule">(
    variant === "reschedule" ? "schedule" : "now",
  );
  const [day, setDay] = useState<Day>(scheduledDay ?? minDay);

  // A day in full, in the site's time zone: "miércoles, 23 de diciembre de
  // 2026". Its first instant is on that day there, wherever Any is.
  function fullDate(value: Day): string {
    return format.dateTime(startOfLocalDay(value, siteConfig.timeZone), {
      dateStyle: "full",
      timeZone: siteConfig.timeZone,
    });
  }

  // One form, two actions: the wrapper calls the one the form asks for,
  // and shows a toast when it works. Once published or scheduled, the page
  // renders again with other buttons: the toast lives in the studio's
  // frame, and stays.
  const [state, formAction, pending] = useActionState(
    async (_previousState: PublishFormState, formData: FormData): Promise<PublishFormState> => {
      const toSchedule = formData.get("mode") === "schedule";
      const result = toSchedule
        ? await schedulePost(null, formData)
        : await publishPost(null, formData);
      if (result === null) {
        add({
          title: toSchedule
            ? t("publish.scheduled", { date: fullDate(String(formData.get("day"))) })
            : t("publish.published"),
        });
        onDone();
      }
      return result;
    },
    null,
  );

  const scheduling = mode === "schedule";

  function submitLabel(): string {
    if (!scheduling) {
      return t(pending ? "publish.pending" : "publish.confirm");
    }
    if (pending) {
      return t("publish.pendingSchedule");
    }
    return t(variant === "reschedule" ? "publish.reschedule.confirm" : "publish.confirmSchedule");
  }

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="postId" value={postId} />
      <input
        type="hidden"
        name="expectedStatus"
        value={variant === "draft" ? "draft" : "scheduled"}
      />

      {variant === "draft" ? (
        // Native radio buttons: the browser makes them one group, where the
        // arrow keys move the choice, and sends the checked one's value.
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("publish.when")}</legend>
          {(["now", "schedule"] as const).map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="mode"
                value={option}
                checked={mode === option}
                onChange={() => setMode(option)}
                className="size-4 shrink-0 accent-primary"
              />
              {t(`publish.${option}`)}
            </label>
          ))}
        </fieldset>
      ) : (
        <input type="hidden" name="mode" value={mode} />
      )}

      {scheduling && (
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-day`} className="text-sm font-medium">
            {t("publish.day")}
          </label>
          {/* The browser's own date picker. min greys out today and the
              days before, and the browser refuses to send them; the action
              checks again. */}
          <Input
            id={`${id}-day`}
            type="date"
            name="day"
            min={minDay}
            required
            value={day}
            onChange={(event) => setDay(event.target.value)}
            aria-describedby={`${id}-when`}
            className="w-auto self-start"
          />
          {/* Read out again as the day changes. An empty field, or a day
              typed before min, gets the rule instead. */}
          <p id={`${id}-when`} aria-live="polite" className="text-sm text-muted-foreground">
            {day >= minDay
              ? t("scheduledFor", { date: fullDate(day), city: timeZoneCity(siteConfig.timeZone) })
              : t("publish.dayHint")}
          </p>
        </div>
      )}

      {state?.error && (
        <p role="alert" className="text-destructive">
          {t(`publish.errors.${state.error}`)}
        </p>
      )}
      {showBlocked && <p className="text-muted-foreground">{t("publish.blocked")}</p>}

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />} disabled={pending}>
          {t("publish.cancel")}
        </DialogClose>
        <Button type="submit" disabled={blocked || pending}>
          {submitLabel()}
        </Button>
      </DialogFooter>
    </form>
  );
}
