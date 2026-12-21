"use client";

import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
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
import { type CloseUserSessionsState, closeUserSessions } from "@/lib/studio/user-actions";

type CloseSessionsButtonProps = {
  userId: string;
  name: string;
  // Sessions not expired yet. Off with none.
  activeSessions: number;
};

// "Cerrar sus sesiones": signs the user out in every browser, after asking.
// It does not take their access away; their role does that.
export function CloseSessionsButton({ userId, name, activeSessions }: CloseSessionsButtonProps) {
  const t = useTranslations("Studio.users.sessions");
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        disabled={activeSessions === 0}
        aria-label={activeSessions > 0 ? t("triggerLabel", { name }) : undefined}
        render={<Button variant="outline" size="sm" />}
      >
        {activeSessions > 0 && <LogOutIcon aria-hidden="true" />}
        {t("trigger", { count: activeSessions })}
      </AlertDialogTrigger>

      <AlertDialogContent>
        {/* Mounted only while the dialog is open: each opening starts
            without the last attempt's error. */}
        <CloseSessionsForm userId={userId} name={name} onClosed={() => setOpen(false)} />
      </AlertDialogContent>
    </AlertDialog>
  );
}

type CloseSessionsFormProps = {
  userId: string;
  name: string;
  onClosed: () => void;
};

function CloseSessionsForm({ userId, name, onClosed }: CloseSessionsFormProps) {
  const t = useTranslations("Studio.users.sessions");
  const { add } = useToastManager();
  const closedMessage = t("closed", { name });

  const [state, formAction, pending] = useActionState(
    async (previousState: CloseUserSessionsState, formData: FormData) => {
      const result = await closeUserSessions(previousState, formData);
      if (result?.closed !== undefined) {
        add({ title: closedMessage });
        onClosed();
      }
      return result;
    },
    null,
  );

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="userId" value={userId} />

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
        <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
          {pending ? t("pending") : t("confirm")}
        </AlertDialogAction>
      </AlertDialogFooter>
    </form>
  );
}
