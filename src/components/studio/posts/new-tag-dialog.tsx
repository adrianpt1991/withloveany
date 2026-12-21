"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useId, useState } from "react";
import { TermTranslationFields } from "@/components/studio/taxonomy/term-translation-fields";
import { useTermFields } from "@/components/studio/taxonomy/use-term-fields";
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
import { routing } from "@/i18n/routing";
import { createTerm, type TermFormState } from "@/lib/studio/term-actions";

type NewTagDialogProps = {
  // The tag was created: the settings form checks it.
  onCreated: (key: string) => void;
};

// "Nueva etiqueta" in an article's settings: a tag created without leaving
// the article, with its name and slug in English, and in Spanish if Any
// wants. Its key is its English slug. Rooms and categories, which need both
// languages and change the site's menus, are created in /studio/taxonomy.
//
// The dialog renders in a portal, at the end of <body>: its <form> is not
// inside the settings <form> in the page, as HTML requires, even though it
// is inside it in React's tree.
export function NewTagDialog({ onCreated }: NewTagDialogProps) {
  const t = useTranslations("Studio.taxonomy.newTag");
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* type="button": inside the settings form, a plain <button> would
          submit it. */}
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
        <PlusIcon aria-hidden="true" />
        {t("trigger")}
      </DialogTrigger>

      <DialogContent
        closeLabel={t("close")}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while the dialog is open: each opening starts
            empty. */}
        <NewTagForm
          onCreated={(key) => {
            setOpen(false);
            onCreated(key);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function NewTagForm({ onCreated }: NewTagDialogProps) {
  const t = useTranslations("Studio.taxonomy");
  const { add } = useToastManager();
  const id = useId();
  const fields = useTermFields({});
  const createdMessage = t("form.created", { kind: "tags" });

  // As in TermForm: the wrapper shows the toast and closes the dialog. The
  // action renders the article's page again (updateTag), and the new tag
  // appears among the checkboxes.
  const [state, formAction, pending] = useActionState(
    async (previousState: TermFormState, formData: FormData): Promise<TermFormState> => {
      const result = await createTerm(previousState, formData);
      if (result?.saved) {
        add({ title: createdMessage });
        onCreated(result.saved.key);
      }
      return result;
    },
    null,
  );
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="kind" value="tags" />
      {/* The key is the English slug: the same rules, and its errors show
          next to the slug. Only "taken" is its own (below). */}
      <input type="hidden" name="key" value={fields.slugs.en} />

      {routing.locales.map((locale) => (
        <TermTranslationFields
          key={locale}
          id={`${id}-${locale}`}
          locale={locale}
          optional={locale !== routing.defaultLocale}
          name={fields.names[locale]}
          slug={fields.slugs[locale]}
          locked={false}
          errors={errors}
          onNameChange={(value) => fields.changeName(locale, value)}
          onSlugChange={(value) => fields.changeSlug(locale, value)}
          onSlugBlur={(value) => fields.blurSlug(locale, value)}
        />
      ))}

      {errors.key === "keyTaken" && (
        <p role="alert" className="text-sm text-destructive">
          {t("newTag.keyTaken", { key: fields.slugs.en })}
        </p>
      )}
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`form.errors.${state.error}`)}
        </p>
      )}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" disabled={pending} />}>
          {t("newTag.cancel")}
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? t("form.pending") : t("form.create")}
        </Button>
      </DialogFooter>
    </form>
  );
}
