"use client";

import { useTranslations } from "next-intl";
import { useActionState, useId, useState } from "react";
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
import { NativeSelect, NativeSelectOption } from "@/components/studio/ui/native-select";
import { useToastManager } from "@/components/studio/ui/toast";
import { type Role, ROLES, toRole } from "@/lib/auth/roles";
import { type ChangeUserRoleState, changeUserRole } from "@/lib/studio/user-actions";

type UserRoleControlProps = {
  userId: string;
  name: string;
  // The saved role.
  role: Role;
};

// A user's role: a select and "Cambiar", which asks first.
//
// Choosing in the select changes nothing by itself: only the button opens
// the dialog. Changing a field must not open another window on its own
// (WCAG 3.2.2, "On Input"), and on Windows the arrow keys change a closed
// select's value, so each key press would open the dialog.
//
// The list mounts it with key={id + role}: when the saved role changes,
// after a change here or another admin's, it starts again from that role.
export function UserRoleControl({ userId, name, role }: UserRoleControlProps) {
  const t = useTranslations("Studio.users.role");
  const tRoles = useTranslations("Studio.roles");
  const [selected, setSelected] = useState(role);
  const [open, setOpen] = useState(false);
  const selectId = useId();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={selectId} className="sr-only">
        {t("label", { name })}
      </label>
      <NativeSelect
        id={selectId}
        size="sm"
        value={selected}
        onChange={(event) => setSelected(toRole(event.target.value))}
        className="w-28"
      >
        {ROLES.map((value) => (
          <NativeSelectOption key={value} value={value}>
            {tRoles(value)}
          </NativeSelectOption>
        ))}
      </NativeSelect>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          disabled={selected === role}
          aria-label={t("changeLabel", { name })}
          render={<Button variant="outline" size="sm" />}
        >
          {t("change")}
        </AlertDialogTrigger>

        <AlertDialogContent>
          {/* Mounted only while the dialog is open: each opening starts
              without the last attempt's error. */}
          <RoleChangeForm
            userId={userId}
            name={name}
            from={role}
            to={selected}
            onChanged={() => setOpen(false)}
          />
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

type RoleChangeFormProps = {
  userId: string;
  name: string;
  from: Role;
  to: Role;
  onChanged: () => void;
};

function RoleChangeForm({ userId, name, from, to, onChanged }: RoleChangeFormProps) {
  const t = useTranslations("Studio.users.role");
  const tRoles = useTranslations("Studio.roles");
  const { add } = useToastManager();
  const savedMessage = t("saved", { name, role: tRoles(to) });

  // The wrapper calls the action, then shows the toast and closes the
  // dialog when the role changed. The action renders the list again
  // (refresh), with the new role.
  const [state, formAction, pending] = useActionState(
    async (previousState: ChangeUserRoleState, formData: FormData) => {
      const result = await changeUserRole(previousState, formData);
      if (result?.saved) {
        add({ title: savedMessage });
        onChanged();
      }
      return result;
    },
    null,
  );

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={to} />

      <AlertDialogHeader>
        <AlertDialogTitle>{t("title", { name })}</AlertDialogTitle>
        <AlertDialogDescription>
          {t("description", { from: tRoles(from), to: tRoles(to) })}
        </AlertDialogDescription>
      </AlertDialogHeader>

      <p className="text-sm">{t(`allows.${to}`)}</p>
      <p className="text-sm text-muted-foreground">{t("immediate")}</p>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}

      <AlertDialogFooter>
        <AlertDialogCancel disabled={pending}>{t("cancel")}</AlertDialogCancel>
        {/* Not a Close: the dialog stays open while the action runs, and if
            it refuses the change. */}
        <AlertDialogAction type="submit" disabled={pending}>
          {pending ? t("pending") : t("confirm", { role: tRoles(to) })}
        </AlertDialogAction>
      </AlertDialogFooter>
    </form>
  );
}
