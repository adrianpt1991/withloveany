import { describe, expect, it } from "vitest";
import { saveIndicator } from "./save-state";

const idle = { isDirty: false, isSaving: false, failed: false, conflict: false };

describe("saveIndicator", () => {
  it("is saved with no changes", () => {
    expect(saveIndicator(idle)).toBe("saved");
  });

  it("is unsaved with changes", () => {
    expect(saveIndicator({ ...idle, isDirty: true })).toBe("unsaved");
  });

  it("is saving while a save is on its way, with or without new changes", () => {
    expect(saveIndicator({ ...idle, isSaving: true })).toBe("saving");
    expect(saveIndicator({ ...idle, isSaving: true, isDirty: true, failed: true })).toBe("saving");
  });

  it("is an error when the changes failed to save", () => {
    expect(saveIndicator({ ...idle, isDirty: true, failed: true })).toBe("error");
  });

  it("is saved after undoing the changes that failed", () => {
    expect(saveIndicator({ ...idle, failed: true })).toBe("saved");
  });

  it("is a conflict whatever else is true", () => {
    expect(saveIndicator({ isDirty: true, isSaving: true, failed: true, conflict: true })).toBe(
      "conflict",
    );
  });
});
