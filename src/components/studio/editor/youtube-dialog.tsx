"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/studio/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/studio/ui/dialog";
import { Input } from "@/components/studio/ui/input";
import { parseYoutubeUrl } from "@/lib/content/youtube";

type YoutubeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Called with the id of the video whose address was pasted. Whoever
  // opened the dialog decides what comes next: insert it, or change one.
  onSubmit: (videoId: string) => void;
  title: string;
  // The confirm button, e.g. "Insertar".
  confirmLabel: string;
  // The address the field starts with: the current video's, when changing it.
  initialUrl?: string;
};

// A dialog to paste a YouTube address. It accepts any address YouTube gives
// (parseYoutubeUrl) and returns only the video's id.
export function YoutubeDialog({ open, onOpenChange, ...formProps }: YoutubeDialogProps) {
  const t = useTranslations("Studio.posts.editor.video");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{formProps.title}</DialogTitle>
          <DialogDescription>{t("hint")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while the dialog is open: each opening starts the
            field again. */}
        <YoutubeForm {...formProps} />
      </DialogContent>
    </Dialog>
  );
}

function YoutubeForm({
  onSubmit,
  confirmLabel,
  initialUrl = "",
}: Pick<YoutubeDialogProps, "onSubmit" | "confirmLabel" | "initialUrl">) {
  const t = useTranslations("Studio.posts.editor.video");
  const [value, setValue] = useState(initialUrl);
  const [invalid, setInvalid] = useState(false);
  const inputId = useId();
  const messageId = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const videoId = parseYoutubeUrl(value);
    if (videoId === null) {
      setInvalid(true);
      return;
    }
    onSubmit(videoId);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={inputId} className="font-medium">
        {t("urlLabel")}
      </label>
      <Input
        id={inputId}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setInvalid(false);
        }}
        // Text, not "url": the field also takes addresses without
        // https://. inputMode still shows the URL keyboard on phones.
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        placeholder={t("urlPlaceholder")}
        aria-invalid={invalid}
        aria-describedby={invalid ? messageId : undefined}
      />
      {/* role="alert": a screen reader reads it as soon as it appears. */}
      {invalid && (
        <p id={messageId} role="alert" className="text-xs text-destructive">
          {t("invalid")}
        </p>
      )}

      <DialogFooter className="mt-4">
        <DialogClose render={<Button type="button" variant="outline" />}>{t("cancel")}</DialogClose>
        <Button type="submit">{confirmLabel}</Button>
      </DialogFooter>
    </form>
  );
}
