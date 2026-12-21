// What the editor's save status shows. Pure code, so the tests can run it.

// How long a draft waits after the last change before it saves itself.
export const AUTOSAVE_DELAY_MS = 2000;

export type SaveIndicator = "saved" | "saving" | "unsaved" | "error" | "conflict";

type SaveState = {
  // The fields differ from what was last saved.
  isDirty: boolean;
  isSaving: boolean;
  // The last save failed.
  failed: boolean;
  // Another tab or device changed the article: nothing can be saved here.
  conflict: boolean;
};

export function saveIndicator({ isDirty, isSaving, failed, conflict }: SaveState): SaveIndicator {
  if (conflict) {
    return "conflict";
  }
  if (isSaving) {
    return "saving";
  }
  // Back to what was saved, after undoing a change that failed to save:
  // there is nothing left to save.
  if (!isDirty) {
    return "saved";
  }
  return failed ? "error" : "unsaved";
}
