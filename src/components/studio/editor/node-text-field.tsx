"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type NodeTextFieldProps = {
  // The text in the document: an attribute of the node.
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  readOnly: boolean;
  lang: string;
  label: string;
  placeholder: string;
  className?: string;
};

// A line of plain text that belongs to a node, written in a field of its
// own inside the node's view: an image's caption, a quote's attribution.
// Tiptap leaves the keys typed in a field to it.
//
// The field keeps its own text. Tiptap tells React that the node changed a
// moment after each keystroke, not during it; a field showing the node's
// attribute directly would get its text back late, and the cursor would
// jump to the end. The node can also change without the field, with Cmd+Z:
// then the field takes the node's text.
export function NodeTextField({
  value,
  onChange,
  maxLength,
  readOnly,
  lang,
  label,
  placeholder,
  className,
}: NodeTextFieldProps) {
  const [text, setText] = useState(value);
  const [lastValue, setLastValue] = useState(value);

  // Adjusting state while rendering, as React recommends for "state that
  // follows a prop": React renders again at once, before showing anything.
  if (value !== lastValue) {
    setLastValue(value);
    setText(value);
  }

  return (
    <input
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange(event.target.value);
      }}
      readOnly={readOnly}
      maxLength={maxLength}
      lang={lang}
      aria-label={label}
      placeholder={placeholder}
      className={cn(
        "w-full border-b border-transparent bg-transparent text-center outline-none placeholder:text-muted-foreground focus-visible:border-input",
        className,
      )}
    />
  );
}
