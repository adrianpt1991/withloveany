"use client";

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/studio/ui/button";
import { moveTerm } from "@/lib/studio/term-actions";
import type { OrderedTermKind } from "@/lib/validation/taxonomy";

type MoveTermButtonsProps = {
  kind: OrderedTermKind;
  termKey: string;
  // The term's name, for the buttons' labels and the announcement.
  name: string;
  // Its place in the list, from 1, and the length of the list.
  position: number;
  total: number;
};

// "Subir" and "Bajar" on a row of the rooms or categories, the order of the
// site. Buttons, not drag and drop: they work with the keyboard, and the
// screen reader says what each one does.
//
// One form, two submit buttons with name="direction": the form data carries
// the value of the one pressed. It posts to the moveTerm Server Action even
// before React has loaded. The action renders the page again with the new
// order (updateTag).
export function MoveTermButtons({ kind, termKey, name, position, total }: MoveTermButtonsProps) {
  const t = useTranslations("Studio.taxonomy.move");
  const [state, formAction, pending] = useActionState(moveTerm, null);
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  // Set when Any presses a button here: the answer to that press, and only
  // that one, moves the focus.
  const awaitingFocus = useRef(false);

  // Moving the row can take the focus away from the button just pressed:
  // React moves rows in the page to put them in the new order, and a
  // focused element that moves loses the focus. Once this row is in its
  // new place (its position is the one the action answered), the focus
  // goes back to the same button, or to the other one if this one is now
  // off (the term reached the top or the bottom). A ref, not state: it
  // changes no render.
  const moved = state?.moved;
  useEffect(() => {
    if (!awaitingFocus.current || !moved || moved.position !== position) {
      return;
    }
    awaitingFocus.current = false;
    const [same, other] =
      moved.direction === "up"
        ? [upRef.current, downRef.current]
        : [downRef.current, upRef.current];
    (same && !same.disabled ? same : other)?.focus();
  }, [moved, position]);

  return (
    <form
      action={formAction}
      onSubmit={() => {
        awaitingFocus.current = true;
      }}
      className="flex flex-col items-start"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="key" value={termKey} />
      <div className="flex gap-1">
        <Button
          ref={upRef}
          type="submit"
          name="direction"
          value="up"
          variant="ghost"
          size="icon-sm"
          disabled={pending || position === 1}
          aria-label={t("up", { name })}
        >
          <ArrowUpIcon aria-hidden="true" />
        </Button>
        <Button
          ref={downRef}
          type="submit"
          name="direction"
          value="down"
          variant="ghost"
          size="icon-sm"
          disabled={pending || position === total}
          aria-label={t("down", { name })}
        >
          <ArrowDownIcon aria-hidden="true" />
        </Button>
      </div>

      {/* A live region: a screen reader announces its new text, "Cocina:
          posición 2 de 6", without moving the focus. It stays in the page
          between moves, so the change is what gets announced. */}
      <p role="status" className="sr-only">
        {moved && t("moved", { name, position: moved.position, total: moved.total })}
      </p>
      {state?.error && (
        <p role="alert" className="text-xs text-destructive">
          {t(`errors.${state.error}`)}
        </p>
      )}
    </form>
  );
}
