"use client";

import { Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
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
import { deleteTerm } from "@/lib/studio/term-actions";
import type { TermKind } from "@/lib/validation/taxonomy";

type DeleteTermButtonProps = {
  kind: TermKind;
  termKey: string;
  // The name shown in the question.
  name: string;
  // How many articles use the term: while any does, it cannot be deleted.
  usageCount: number;
};

// "Eliminar" in a term's side panel, with a dialog that asks first. Off
// while an article uses the term, with a note that says how many (the panel
// lists them above); the action checks it again on the server, and the
// database last of all.
//
// On success the action redirects to the term's tab, which shows the toast.
// On failure it returns an error, shown inside the dialog, which stays open.
export function DeleteTermButton({ kind, termKey, name, usageCount }: DeleteTermButtonProps) {
  const t = useTranslations("Studio.taxonomy.delete");
  const [state, formAction, pending] = useActionState(deleteTerm, null);
  const inUse = usageCount > 0;

  return (
    <div className="flex flex-col gap-2">
      <AlertDialog>
        <AlertDialogTrigger
          disabled={inUse}
          render={<Button variant="destructive" className="self-start" />}
        >
          <Trash2Icon aria-hidden="true" />
          {t("trigger", { kind })}
        </AlertDialogTrigger>

        <AlertDialogContent>
          <form action={formAction} className="contents">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="key" value={termKey} />

            <AlertDialogHeader>
              <AlertDialogTitle>{t("title", { name })}</AlertDialogTitle>
              <AlertDialogDescription>{t("description", { kind })}</AlertDialogDescription>
            </AlertDialogHeader>

            {state?.error && (
              <p role="alert" className="text-sm text-destructive">
                {state.error === "inUse" ? t("errors.inUse", { kind }) : t(`errors.${state.error}`)}
              </p>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
              {/* Not a Close: the dialog stays open while the action runs,
                  and if it fails. */}
              <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
                {pending ? t("pending") : t("confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      {inUse && (
        <p className="text-sm text-muted-foreground">
          {t("inUseNote", { kind, count: usageCount })}
        </p>
      )}
    </div>
  );
}
