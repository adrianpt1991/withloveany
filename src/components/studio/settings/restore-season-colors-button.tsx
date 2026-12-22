"use client";

import { useTranslations } from "next-intl";
import { type RefObject, useActionState, useRef, useState } from "react";
import { srOnly } from "@/components/studio/sr-only";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/studio/ui/alert-dialog";
import { Button } from "@/components/studio/ui/button";
import { useToastManager } from "@/components/studio/ui/toast";
import type { Season } from "@/config/site";
import { type RestoreSeasonColorsState, restoreSeasonColors } from "@/lib/studio/settings-actions";

type RestoreSeasonColorsButtonProps = {
  season: Season;
  name: string;
  // Without colors of its own there is nothing to restore: no button.
  customized: boolean;
  // Where the keyboard focus goes once restored: the button is gone by then.
  focusAfterRef: RefObject<HTMLElement | null>;
  onRestored: () => void;
};

// "Restaurar colores originales", with a dialog that asks first.
export function RestoreSeasonColorsButton({
  season,
  name,
  customized,
  focusAfterRef,
  onRestored,
}: RestoreSeasonColorsButtonProps) {
  const t = useTranslations("Studio.siteSettings.colors.restore");
  const [open, setOpen] = useState(false);
  const restoredRef = useRef(false);

  return (
    // Only the button comes and goes with `customized`. The dialog stays, to
    // close and move the focus by itself after restoring.
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        restoredRef.current = false;
        setOpen(nextOpen);
      }}
    >
      {customized && (
        <AlertDialogTrigger render={<Button variant="outline" />}>
          {t.rich("trigger", { name, sr: srOnly })}
        </AlertDialogTrigger>
      )}

      <AlertDialogContent finalFocus={() => (restoredRef.current ? focusAfterRef.current : true)}>
        {/* Mounted only while the dialog is open: each opening starts without
            the last attempt's error. */}
        <RestoreForm
          season={season}
          name={name}
          onRestored={() => {
            restoredRef.current = true;
            setOpen(false);
            onRestored();
          }}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

type RestoreFormProps = {
  season: Season;
  name: string;
  onRestored: () => void;
};

function RestoreForm({ season, name, onRestored }: RestoreFormProps) {
  const t = useTranslations("Studio.siteSettings.colors.restore");
  const { add } = useToastManager();

  // As in UserRoleControl: the wrapper calls the action, then shows the toast
  // and closes the dialog if it worked.
  const [state, formAction, pending] = useActionState(
    async (previousState: RestoreSeasonColorsState, formData: FormData) => {
      const result = await restoreSeasonColors(previousState, formData);
      if (result?.restored) {
        add({ title: t("restored", { name }) });
        onRestored();
      }
      return result;
    },
    null,
  );

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="season" value={season} />

      <AlertDialogHeader>
        <AlertDialogTitle>{t("title", { name })}</AlertDialogTitle>
        <AlertDialogDescription>{t("description")}</AlertDialogDescription>
      </AlertDialogHeader>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <AlertDialogFooter>
        <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
        {/* Not a Close: the dialog stays open while the action runs, and if
            it fails. */}
        <AlertDialogAction type="submit" disabled={pending}>
          {pending ? t("pending") : t("confirm")}
        </AlertDialogAction>
      </AlertDialogFooter>
    </form>
  );
}
