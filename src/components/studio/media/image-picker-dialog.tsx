"use client";

import { CheckIcon, ImageUpIcon, LoaderCircleIcon, SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/studio/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/studio/ui/dialog";
import { Input } from "@/components/studio/ui/input";
import {
  type PickerPage,
  type PickerParams,
  pickerHref,
  type StudioImage,
} from "@/lib/studio/media-list";
import { MAX_QUERY_LENGTH } from "@/lib/studio/post-list";
import { MediaThumbnail } from "./media-thumbnail";
import { UploadImageDialog } from "./upload-image-dialog";

// How wide a thumbnail is in the picker: three columns on phones, four from
// 640 px, inside a dialog of at most 48rem.
const THUMBNAIL_SIZES = "(min-width: 640px) 180px, 33vw";

type ImagePickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Called with the image chosen. Whoever opened the picker decides what
  // comes next: save it as a cover, insert it in the text…
  onSelect: (image: StudioImage) => void;
  title: string;
  // The confirm button, e.g. "Usar como portada".
  confirmLabel: string;
  // The image chosen now, such as the current cover: marked when it shows.
  currentId?: number;
};

// A dialog to choose an image of the library: search it, load more, or
// upload a new one from here. It returns the chosen image; it saves nothing
// itself.
export function ImagePickerDialog({
  open,
  onOpenChange,
  onSelect,
  title,
  confirmLabel,
  currentId,
}: ImagePickerDialogProps) {
  const t = useTranslations("Studio.media.picker");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t("close")}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {/* Mounted only while the dialog is open: each opening reads the
            library again. */}
        <ImagePicker onSelect={onSelect} confirmLabel={confirmLabel} currentId={currentId} />
      </DialogContent>
    </Dialog>
  );
}

// What the picker asks the server for. A new object for every request, even
// a repeated one: the effect below runs whenever it changes.
type PickerRequest = PickerParams & { attempt: number };

// "loading": the first page of a search. "loadingMore": the next page, under
// the images already shown.
type Status = "loading" | "loadingMore" | "ready" | "error";

type ImagePickerProps = Pick<ImagePickerDialogProps, "onSelect" | "confirmLabel" | "currentId">;

function ImagePicker({ onSelect, confirmLabel, currentId }: ImagePickerProps) {
  const t = useTranslations("Studio.media.picker");

  const [request, setRequest] = useState<PickerRequest>({ offset: 0, attempt: 0 });
  const [images, setImages] = useState<StudioImage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<Status>("loading");
  const [selectedId, setSelectedId] = useState(currentId);
  const [uploadOpen, setUploadOpen] = useState(false);

  // Fetches the page the request asks for: the first page of a search
  // replaces the images, the next ones are added after them. The cleanup
  // cancels a request that a newer one replaces, or that is still running
  // when the dialog closes, so an old answer never overwrites a new one.
  useEffect(() => {
    const controller = new AbortController();

    fetchPickerPage(request, controller.signal).then(
      (page) => {
        // An answer that arrived just as a newer request replaced it.
        if (controller.signal.aborted) {
          return;
        }
        setImages((shown) =>
          request.offset === 0
            ? page.images
            : // An upload in between can shift the pages by one: no image
              // is shown twice.
              [
                ...shown,
                ...page.images.filter((image) => !shown.some(({ id }) => id === image.id)),
              ],
        );
        setHasMore(page.hasMore);
        setStatus("ready");
      },
      () => {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      },
    );

    return () => controller.abort();
  }, [request]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get("q");
    const query = typeof text === "string" ? text.trim() : "";
    setStatus("loading");
    setRequest({ query: query || undefined, offset: 0, attempt: 0 });
  }

  function loadMore() {
    setStatus("loadingMore");
    setRequest({ query: request.query, offset: images.length, attempt: 0 });
  }

  // The same request again.
  function retry() {
    setStatus(request.offset === 0 ? "loading" : "loadingMore");
    setRequest({ ...request, attempt: request.attempt + 1 });
  }

  // A new image goes first, marked: Any confirms it like any other.
  function handleUploaded(image: StudioImage) {
    setUploadOpen(false);
    setImages((shown) => [image, ...shown.filter(({ id }) => id !== image.id)]);
    setSelectedId(image.id);
    setStatus((current) => (current === "error" ? "ready" : current));
  }

  const selected = images.find((image) => image.id === selectedId);
  const showImages = status !== "loading" && images.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <form role="search" onSubmit={search} className="flex items-center gap-2">
          <label htmlFor="picker-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <div className="relative w-full sm:w-64">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="picker-search"
              type="search"
              name="q"
              placeholder={t("searchPlaceholder")}
              maxLength={MAX_QUERY_LENGTH}
              className="pl-8"
            />
          </div>
          <Button type="submit" variant="outline">
            {t("searchSubmit")}
          </Button>
        </form>

        <Button variant="outline" onClick={() => setUploadOpen(true)}>
          <ImageUpIcon aria-hidden="true" />
          {t("upload")}
        </Button>
      </div>

      {showImages && (
        // Native radio buttons, hidden but focusable: the browser makes them
        // one group, where the arrow keys move the choice, and each one is
        // named by the thumbnail's alt text in its label.
        <fieldset>
          <legend className="sr-only">{t("images")}</legend>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map((image) => (
              <li key={image.id}>
                <label className="group relative block cursor-pointer overflow-hidden rounded-lg outline-offset-2 has-checked:ring-3 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-ring">
                  <input
                    type="radio"
                    name="picker-image"
                    value={image.id}
                    checked={image.id === selectedId}
                    onChange={() => setSelectedId(image.id)}
                    className="sr-only"
                  />
                  <MediaThumbnail image={image} sizes={THUMBNAIL_SIZES} />
                  <CheckIcon
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 hidden size-5 rounded-full bg-primary p-0.5 text-primary-foreground group-has-checked:block"
                  />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {/* What is happening, for everyone, and announced to screen readers. */}
      <div role="status" className="flex flex-col items-center gap-2 text-center text-sm">
        {status === "loading" && (
          <p className="flex items-center gap-2 py-8 text-muted-foreground">
            <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin" />
            {t("loading")}
          </p>
        )}
        {status === "ready" && images.length === 0 && (
          <p className="py-8 text-muted-foreground">
            {request.query ? t("noResults") : t("empty")}
          </p>
        )}
        {status === "error" && (
          <>
            <p className="text-destructive">{t("error")}</p>
            <Button variant="outline" onClick={retry}>
              {t("retry")}
            </Button>
          </>
        )}
      </div>

      {hasMore && (status === "ready" || status === "loadingMore") && (
        <Button
          variant="outline"
          onClick={loadMore}
          disabled={status === "loadingMore"}
          className="self-center"
        >
          {status === "loadingMore" ? t("loading") : t("loadMore")}
        </Button>
      )}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>{t("cancel")}</DialogClose>
        {/* Off until another image is chosen: the current one is already
            in place. */}
        <Button
          disabled={!selected || selected.id === currentId}
          onClick={() => selected && onSelect(selected)}
        >
          {confirmLabel}
        </Button>
      </DialogFooter>

      {/* A dialog inside the picker's: Base UI nests them, and the picker
          stays open underneath while the image uploads. */}
      <UploadImageDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={handleUploaded}
      />
    </div>
  );
}

// One page of the library, from /api/studio/media. It throws when the
// connection fails or the server answers with an error. An expired session
// ends on the sign-in page, which is not JSON: that throws too.
async function fetchPickerPage(params: PickerParams, signal: AbortSignal): Promise<PickerPage> {
  const response = await fetch(pickerHref(params), { signal });
  if (!response.ok) {
    throw new Error(`The image library answered with status ${response.status}.`);
  }
  return (await response.json()) as PickerPage;
}
