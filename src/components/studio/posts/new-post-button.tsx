"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Button } from "@/components/studio/ui/button";
import { createDraft } from "@/lib/studio/post-actions";
import { cn } from "@/lib/utils";

type NewPostButtonProps = {
  // Instead of "Nuevo artículo".
  label?: string;
  // For the wrapper, a flex column: the alignment of the button and its
  // error.
  className?: string;
};

// The button that creates an article: on the dashboard, above the list and
// in the list's empty state. A form whose action is a Server Action, so it
// works even before JavaScript loads: the browser posts the form, and the
// action's redirect arrives as a normal redirect.
//
// useActionState runs the action and keeps what it returned (here, an error
// or nothing) and whether it is still running (pending).
export function NewPostButton({ label, className }: NewPostButtonProps) {
  const t = useTranslations("Studio.posts");
  const [state, formAction, pending] = useActionState(createDraft, null);

  return (
    <form action={formAction} className={cn("flex flex-col gap-1.5", className)}>
      <Button type="submit" disabled={pending}>
        <PlusIcon aria-hidden="true" />
        {pending ? t("newPostPending") : (label ?? t("newPost"))}
      </Button>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}
    </form>
  );
}
