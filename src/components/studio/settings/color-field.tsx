"use client";

import { type ReactNode, type Ref, useId, useState } from "react";
import { FieldError } from "@/components/studio/field-error";
import { Input } from "@/components/studio/ui/input";
import type { SeasonTheme } from "@/config/site";
import type { ValidationError } from "@/lib/validation/errors";
import { hexColorSchema } from "@/lib/validation/season-theme";

// A color while it is edited: the text as typed, which may be half a color
// ("#7a2"), and the last color it was. The picker and the preview, which need
// a color at all times, show the second one.
export type ColorDraft = { text: string; color: string };

// `lastColor` is what to show while `text` is not a color.
export function toColorDraft(text: string, lastColor = text): ColorDraft {
  const color = hexColorSchema.safeParse(text);
  return { text, color: color.success ? color.data : lastColor };
}

type ColorFieldProps = {
  name: keyof SeasonTheme;
  label: ReactNode;
  pickerLabel: string;
  hint: string;
  draft: ColorDraft;
  onChange: (draft: ColorDraft) => void;
  error?: ValidationError;
  // The text field, for whoever needs to focus it.
  inputRef?: Ref<HTMLInputElement>;
};

// A color, chosen in the browser's own picker or typed as #rrggbb. Both show
// the same draft, which the form holds, so they cannot disagree. Only the
// text field has a name: it is the one the form sends.
export function ColorField({
  name,
  label,
  pickerLabel,
  hint,
  draft,
  onChange,
  error,
  inputRef,
}: ColorFieldProps) {
  const id = useId();
  // Whether the text was left unfinished. While it is being typed, "#7a2" is
  // not a mistake yet, so that error waits until the field is left. Contrast
  // does not wait: it is only checked on a whole color.
  const [leftUnfinished, setLeftUnfinished] = useState(false);
  const shownError = error === "colorInvalid" && !leftUnfinished ? undefined : error;

  function change(value: string) {
    // Pasted colors often bring a space.
    const next = toColorDraft(value.trim(), draft.color);
    onChange(next);
    if (next.text.toLowerCase() === next.color) {
      setLeftUnfinished(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="self-start text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={pickerLabel}
          value={draft.color}
          onChange={(event) => change(event.target.value)}
          className="h-8 w-12 shrink-0 cursor-pointer rounded-lg border border-input bg-transparent p-1 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Input
          ref={inputRef}
          id={id}
          name={name}
          value={draft.text}
          onChange={(event) => change(event.target.value)}
          onBlur={() => setLeftUnfinished(error === "colorInvalid")}
          onKeyDown={(event) => {
            // Enter sends the form, so whatever is typed counts as finished.
            if (event.key === "Enter") {
              setLeftUnfinished(error === "colorInvalid");
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-28 font-mono"
          aria-invalid={shownError ? true : undefined}
          aria-describedby={[`${id}-hint`, shownError && `${id}-error`].filter(Boolean).join(" ")}
        />
      </div>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </p>
      {/* Always here, even while empty: a screen reader announces what
          appears inside a live region that it already knew. */}
      <div aria-live="polite">
        <FieldError id={`${id}-error`} error={shownError} />
      </div>
    </div>
  );
}
