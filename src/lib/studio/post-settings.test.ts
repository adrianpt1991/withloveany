import { describe, expect, it } from "vitest";
import { postSettingsSchema } from "@/lib/validation/post";
import { idsForKeys, keepOrder, readPostSettingsForm, settingsErrors } from "./post-settings";

function formData(entries: [string, string | Blob][]): FormData {
  const data = new FormData();
  for (const [name, value] of entries) {
    data.append(name, value);
  }
  return data;
}

describe("readPostSettingsForm", () => {
  it("reads every field, with the checked boxes in the form's order", () => {
    const data = formData([
      ["postId", "ignored"],
      ["season", "autumn"],
      ["roomKeys", "kitchen"],
      ["roomKeys", "dining"],
      ["categoryKey", "tablescapes"],
      ["tagKeys", "candles"],
    ]);
    expect(readPostSettingsForm(data)).toEqual({
      season: "autumn",
      roomKeys: ["kitchen", "dining"],
      categoryKey: "tablescapes",
      tagKeys: ["candles"],
    });
  });

  it("reads missing fields as empty", () => {
    expect(readPostSettingsForm(formData([]))).toEqual({
      season: "",
      roomKeys: [],
      categoryKey: "",
      tagKeys: [],
    });
  });

  it("reads a file as empty text", () => {
    const file = new Blob(["x"]);
    const data = formData([
      ["season", file],
      ["roomKeys", file],
      ["categoryKey", file],
    ]);
    expect(readPostSettingsForm(data)).toEqual({
      season: "",
      roomKeys: [""],
      categoryKey: "",
      tagKeys: [],
    });
  });
});

describe("settingsErrors", () => {
  it("keeps the first error of each field", () => {
    const result = postSettingsSchema.safeParse({
      season: "fall",
      roomKeys: [],
      // Both missing and malformed: the first error says it is missing.
      categoryKey: "",
      tagKeys: ["candles"],
    });
    if (result.success) {
      throw new Error("These settings should be invalid");
    }
    expect(settingsErrors(result.error)).toEqual({
      season: "invalidOption",
      roomKeys: "roomsRequired",
      categoryKey: "categoryRequired",
      tagKeys: undefined,
    });
  });
});

describe("keepOrder", () => {
  it("keeps the previous order, then adds the new ones in the form's order", () => {
    expect(
      keepOrder(["dining", "kitchen"], ["living-room", "kitchen", "dining", "outdoor"]),
    ).toEqual(["dining", "kitchen", "living-room", "outdoor"]);
  });

  it("drops the ones no longer selected", () => {
    expect(keepOrder(["dining", "kitchen", "bedroom"], ["bedroom", "kitchen"])).toEqual([
      "kitchen",
      "bedroom",
    ]);
  });

  it("takes the form's order when there was nothing before", () => {
    expect(keepOrder([], [3, 1, 2])).toEqual([3, 1, 2]);
  });

  it("is empty when nothing is selected", () => {
    expect(keepOrder([1, 2], [])).toEqual([]);
  });
});

describe("idsForKeys", () => {
  const rows = [
    { id: 1, key: "living-room" },
    { id: 2, key: "kitchen" },
    { id: 3, key: "dining" },
  ];

  it("returns the ids in the order of the keys", () => {
    expect(idsForKeys(["dining", "living-room"], rows)).toEqual([3, 1]);
  });

  it("returns no ids for no keys", () => {
    expect(idsForKeys([], [])).toEqual([]);
  });

  it("returns null when a key matches no row", () => {
    expect(idsForKeys(["kitchen", "garage"], rows)).toBeNull();
  });
});
