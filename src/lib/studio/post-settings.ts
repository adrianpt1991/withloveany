import * as z from "zod";
import { toValidationError, type ValidationError } from "@/lib/validation/errors";
import type { PostSettings } from "@/lib/validation/post";

// The settings form of an article (post-settings-form.tsx) and its Server
// Action, savePostSettings: plain functions, without the database, so they
// can be tested.

// The form's fields as the browser sends them: text, with "" for "Todo el
// año" and for an article without a category yet. The page fills the form
// with the saved settings in this shape, and the action sends back what it
// received in it.
export type PostSettingsValues = {
  season: string;
  roomKeys: string[];
  categoryKey: string;
  tagKeys: string[];
};

// One error per field, shown next to it.
export type PostSettingsErrors = Partial<Record<keyof PostSettings, ValidationError>>;

// getAll() returns the checked boxes in the form's order.
export function readPostSettingsForm(formData: FormData): PostSettingsValues {
  return {
    season: text(formData.get("season")),
    roomKeys: formData.getAll("roomKeys").map(text),
    categoryKey: text(formData.get("categoryKey")),
    tagKeys: formData.getAll("tagKeys").map(text),
  };
}

// A missing field, or a file instead of text, reads as "". The schema then
// rejects it, except for the season, where "" means all year.
function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

// The first error of each field that has one. A field can have several (an
// empty category is both missing and malformed): the first is the most
// useful.
export function settingsErrors(error: z.ZodError<PostSettings>): PostSettingsErrors {
  const { fieldErrors } = z.flattenError(error);
  const first = (messages: string[] | undefined) =>
    messages?.[0] === undefined ? undefined : toValidationError(messages[0]);

  return {
    season: first(fieldErrors.season),
    roomKeys: first(fieldErrors.roomKeys),
    categoryKey: first(fieldErrors.categoryKey),
    tagKeys: first(fieldErrors.tagKeys),
  };
}

// A post's new rooms or tags in the order to save them: first those it
// already had, in their order, then the new ones, in the form's order. The
// checkboxes follow the list's order, not the post's: without this, saving
// could change the post's first room, the one its cards show.
export function keepOrder<T>(previous: T[], selected: T[]): T[] {
  return [
    ...previous.filter((item) => selected.includes(item)),
    ...selected.filter((item) => !previous.includes(item)),
  ];
}

// The ids of `keys`, in the same order, from the rows a lookup found. null
// when a key matched no row: that term does not exist, or no longer does.
export function idsForKeys(keys: string[], rows: { id: number; key: string }[]): number[] | null {
  const idsByKey = new Map(rows.map((row) => [row.key, row.id]));
  const ids: number[] = [];
  for (const key of keys) {
    const id = idsByKey.get(key);
    if (id === undefined) {
      return null;
    }
    ids.push(id);
  }
  return ids;
}
