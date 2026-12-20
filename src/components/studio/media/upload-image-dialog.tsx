"use client";

import { upload } from "@vercel/blob/client";
import { ImageUpIcon, LoaderCircleIcon } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { type DragEvent, type FormEvent, useEffect, useRef, useState } from "react";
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
import { Progress, ProgressLabel, ProgressValue } from "@/components/studio/ui/progress";
import { type PreparedImage, prepareImage } from "@/lib/media/prepare-image";
import {
  IMAGE_TYPES,
  isImageType,
  MAX_UPLOAD_BYTES,
  uploadPathname,
} from "@/lib/media/upload-rules";
import { saveUploadedImage } from "@/lib/studio/media-actions";
import { formatName, type StudioImage } from "@/lib/studio/media-list";
import { cn } from "@/lib/utils";
import type { ImageAltErrors } from "@/lib/validation/media";
import { AltField, AltHelp } from "./alt-field";

type UploadImageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Called once the image is saved, with its row. Whoever opened the dialog
  // decides what comes next: close it, select the image…
  onUploaded: (image: StudioImage) => void;
};

// The "Subir imagen" dialog: choose or drop a file, check it, see it, write
// its alt texts and upload it. The image goes from the browser straight to
// Vercel Blob; then the saveUploadedImage Server Action saves its row.
export function UploadImageDialog({ open, onOpenChange, onUploaded }: UploadImageDialogProps) {
  const t = useTranslations("Studio.media.upload");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t("close")}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while the dialog is open: each opening starts with an
            empty form, and closing it cancels an upload in progress. */}
        <UploadImageForm onUploaded={onUploaded} />
      </DialogContent>
    </Dialog>
  );
}

// The chosen file, ready to upload.
type Selected = {
  fileName: string;
  prepared: PreparedImage;
  // A blob: URL for the preview. It holds the file in memory until revoked.
  previewUrl: string;
};

type Status = "idle" | "preparing" | "uploading" | "saving";

// Keys of Studio.media.upload.errors. tooLarge also shows the file's size.
type UploadError =
  | {
      key: "invalidType" | "unreadable" | "network" | "uploadFailed" | "invalidFile" | "saveFailed";
    }
  | { key: "tooLarge"; megabytes: number };

const BYTES_PER_MEGABYTE = 1024 * 1024;

function UploadImageForm({ onUploaded }: { onUploaded: (image: StudioImage) => void }) {
  const t = useTranslations("Studio.media.upload");
  const format = useFormatter();
  const locale = useLocale();

  const [selected, setSelected] = useState<Selected | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [percentage, setPercentage] = useState(0);
  const [error, setError] = useState<UploadError | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ImageAltErrors>({});
  const [altEn, setAltEn] = useState("");
  const [altEs, setAltEs] = useState("");
  const [dragging, setDragging] = useState(false);

  // The upload in progress, to cancel it. A ref, not state: changing it
  // needs no new render.
  const uploadRef = useRef<AbortController | null>(null);

  // When the dialog closes (this form unmounts), cancel the upload. The
  // cleanup function of an effect with no dependencies runs on unmount.
  useEffect(() => {
    return () => uploadRef.current?.abort();
  }, []);

  // Free the preview's memory when it is replaced or the form unmounts. The
  // effect does nothing when it runs; its cleanup runs with the old URL
  // before the next run, and on unmount.
  const previewUrl = selected?.previewUrl;
  useEffect(() => {
    if (!previewUrl) {
      return;
    }
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const busy = status !== "idle";

  // A file chosen in the file picker or dropped on the zone.
  async function choose(file: File | undefined) {
    if (!file || busy) {
      return;
    }
    setError(null);

    // Checked before reading the file: the type comes from its extension,
    // and prepareImage then fails on a file that is not really an image.
    if (!isImageType(file.type)) {
      setError({ key: "invalidType" });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      // Rounded up: "10,1 MB", never a "10 MB" that is over the limit.
      setError({
        key: "tooLarge",
        megabytes: Math.ceil((file.size / BYTES_PER_MEGABYTE) * 10) / 10,
      });
      return;
    }

    setStatus("preparing");
    try {
      const prepared = await prepareImage(file);
      setSelected({
        fileName: file.name,
        prepared,
        previewUrl: URL.createObjectURL(prepared.blob),
      });
    } catch {
      setError({ key: "unreadable" });
    } finally {
      setStatus("idle");
    }
  }

  // The file picker, inside the drop zone or the "Elegir otra" link: a
  // click on either opens it. Visually hidden but focusable, so the keyboard
  // reaches it, and its label shows the focus (has-focus-visible). The value
  // is cleared after each choice, so the same file can be chosen again.
  const fileInput = (
    <input
      type="file"
      accept={IMAGE_TYPES.join(",")}
      disabled={busy}
      className="sr-only"
      onChange={(event) => {
        void choose(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );

  function handleDrop(event: DragEvent<HTMLElement>) {
    // Without preventDefault, the browser opens the dropped file itself.
    event.preventDefault();
    setDragging(false);
    void choose(event.dataTransfer.files[0]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) {
      return;
    }

    // The same rule as the server, checked first so that a missing text
    // never costs an upload. maxLength already stops longer texts.
    if (altEn.trim() === "") {
      setFieldErrors({ altEn: "altRequired" });
      return;
    }
    setFieldErrors({});
    setError(null);

    const controller = new AbortController();
    uploadRef.current = controller;
    setPercentage(0);
    setStatus("uploading");

    let url: string;
    try {
      // 1. Asks /api/studio/media/upload for a token, then sends the file to
      //    Vercel Blob with it, reporting the progress.
      const blob = await upload(
        uploadPathname(selected.fileName, selected.prepared.type),
        selected.prepared.blob,
        {
          access: "public",
          handleUploadUrl: "/api/studio/media/upload",
          contentType: selected.prepared.type,
          abortSignal: controller.signal,
          onUploadProgress: (progress) => setPercentage(progress.percentage),
        },
      );
      url = blob.url;
    } catch (uploadError) {
      // Cancelled because the dialog closed: nothing left to show.
      if (controller.signal.aborted) {
        return;
      }
      // fetch rejects with a TypeError when the connection fails.
      setError({ key: uploadError instanceof TypeError ? "network" : "uploadFailed" });
      setStatus("idle");
      return;
    }

    // 2. Saves the row. A Server Action called like any async function: Next.js
    //    sends the arguments to the server and returns its answer.
    setStatus("saving");
    let result: Awaited<ReturnType<typeof saveUploadedImage>>;
    try {
      result = await saveUploadedImage({ url, altEn, altEs });
    } catch {
      setError({ key: "network" });
      setStatus("idle");
      return;
    }

    if ("image" in result) {
      onUploaded(result.image);
      return;
    }
    if ("fieldErrors" in result) {
      setFieldErrors(result.fieldErrors);
    } else {
      setError({ key: result.error });
    }
    setStatus("idle");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {selected ? (
        <div
          className="flex flex-col gap-2"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- A blob: URL
              only exists in this browser: next/image cannot fetch it. */}
          <img
            src={selected.previewUrl}
            alt={t("previewAlt")}
            className="max-h-64 w-full rounded-lg bg-muted object-contain"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground tabular-nums">
              {t("summary", {
                width: selected.prepared.width,
                height: selected.prepared.height,
                size: format.number(selected.prepared.blob.size / BYTES_PER_MEGABYTE, {
                  maximumFractionDigits: 1,
                }),
                format: formatName(selected.prepared.type),
              })}
            </p>
            <label
              className={cn(
                "cursor-pointer rounded-sm text-sm font-medium underline-offset-4 hover:underline has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                busy && "pointer-events-none opacity-50",
              )}
            >
              {fileInput}
              {t("chooseAnother")}
            </label>
          </div>
        </div>
      ) : (
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            // Its children ignore the pointer: dragging over them would
            // leave the zone and make it flicker.
            "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center transition-colors *:pointer-events-none hover:bg-muted/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            dragging && "border-primary bg-muted/50",
          )}
        >
          {fileInput}
          {status === "preparing" ? (
            <>
              <LoaderCircleIcon
                aria-hidden="true"
                className="size-6 animate-spin text-muted-foreground"
              />
              <span className="text-sm font-medium">{t("preparing")}</span>
            </>
          ) : (
            <>
              <ImageUpIcon aria-hidden="true" className="size-6 text-muted-foreground" />
              <span className="text-sm font-medium">{t("dropzone")}</span>
              <span className="text-sm text-muted-foreground">{t("formats")}</span>
            </>
          )}
        </label>
      )}

      {selected && (
        <>
          <AltField
            id="upload-alt-en"
            locale="en"
            value={altEn}
            onChange={setAltEn}
            error={fieldErrors.altEn}
            disabled={busy}
          />
          <AltField
            id="upload-alt-es"
            locale="es"
            value={altEs}
            onChange={setAltEs}
            error={fieldErrors.altEs}
            disabled={busy}
          />
          <AltHelp />
        </>
      )}

      {(status === "uploading" || status === "saving") && (
        // While saving there is no percentage: null shows the bar as busy.
        <Progress value={status === "saving" ? null : percentage} locale={locale}>
          <ProgressLabel>{status === "saving" ? t("saving") : t("uploading")}</ProgressLabel>
          {status === "uploading" && <ProgressValue />}
        </Progress>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.key === "tooLarge"
            ? t("errors.tooLarge", { size: format.number(error.megabytes) })
            : t(`errors.${error.key}`)}
        </p>
      )}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>{t("cancel")}</DialogClose>
        <Button type="submit" disabled={!selected || busy}>
          {t("submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
