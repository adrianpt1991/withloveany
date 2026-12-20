import { describe, expect, it } from "vitest";
import { CENTER, movePoint, objectPosition, pointAt } from "./focal-point";

describe("objectPosition", () => {
  it("writes the point as CSS percentages", () => {
    expect(objectPosition({ focalX: 35, focalY: 60 })).toBe("35% 60%");
    expect(objectPosition(CENTER)).toBe("50% 50%");
  });
});

describe("pointAt", () => {
  // A box of 400 × 200 px, 100 px from the left and 50 px from the top.
  const box = { left: 100, top: 50, width: 400, height: 200 };

  it("measures from the box's top left corner", () => {
    expect(pointAt(100, 50, box)).toEqual({ focalX: 0, focalY: 0 });
    expect(pointAt(300, 150, box)).toEqual({ focalX: 50, focalY: 50 });
    expect(pointAt(500, 250, box)).toEqual({ focalX: 100, focalY: 100 });
  });

  it("rounds to whole percentages", () => {
    // 141 px of 400 is 35.25 %; 121 px of 200 is 60.5 %.
    expect(pointAt(241, 171, box)).toEqual({ focalX: 35, focalY: 61 });
  });

  it("stays inside the image when dragged past its edges", () => {
    expect(pointAt(0, 400, box)).toEqual({ focalX: 0, focalY: 100 });
  });

  it("gives the center for an empty box", () => {
    expect(pointAt(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual(CENTER);
  });
});

describe("movePoint", () => {
  const point = { focalX: 35, focalY: 60 };

  it.each([
    { key: "ArrowLeft", moved: { focalX: 34, focalY: 60 } },
    { key: "ArrowRight", moved: { focalX: 36, focalY: 60 } },
    { key: "ArrowUp", moved: { focalX: 35, focalY: 59 } },
    { key: "ArrowDown", moved: { focalX: 35, focalY: 61 } },
  ])("moves one step with $key", ({ key, moved }) => {
    expect(movePoint(point, key, false)).toEqual(moved);
  });

  it("moves ten steps with Shift", () => {
    expect(movePoint(point, "ArrowRight", true)).toEqual({ focalX: 45, focalY: 60 });
  });

  it("stops at the edges", () => {
    expect(movePoint({ focalX: 5, focalY: 95 }, "ArrowLeft", true)).toEqual({
      focalX: 0,
      focalY: 95,
    });
    expect(movePoint({ focalX: 5, focalY: 95 }, "ArrowDown", true)).toEqual({
      focalX: 5,
      focalY: 100,
    });
  });

  it.each(["Enter", "Tab", "a", " "])("ignores %j", (key) => {
    expect(movePoint(point, key, false)).toBeNull();
  });
});
