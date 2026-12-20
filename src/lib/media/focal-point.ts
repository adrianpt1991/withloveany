// An image's focal point: the spot that crops keep in view, as percentages
// of its width and height from the top left corner. media.focal_x and
// media.focal_y store it. Pure code, for the server and the browser.

export type FocalPoint = {
  focalX: number;
  focalY: number;
};

// The default: the center, where object-fit: cover crops anyway.
export const CENTER: FocalPoint = { focalX: 50, focalY: 50 };

// One arrow key press moves the point this much; with Shift, ten times more.
const STEP = 1;
const BIG_STEP = 10;

// The CSS object-position of a focal point: "35% 60%".
export function objectPosition({ focalX, focalY }: FocalPoint): string {
  return `${focalX}% ${focalY}%`;
}

// The point under the pointer, in a box that shows the whole image: what
// percentage of the box's width and height lies left of it and above it.
// Rounded to whole percentages, and kept inside the image when the pointer
// is dragged past its edges.
export function pointAt(
  clientX: number,
  clientY: number,
  box: Pick<DOMRect, "left" | "top" | "width" | "height">,
): FocalPoint {
  return {
    focalX: toPercentage((clientX - box.left) / box.width),
    focalY: toPercentage((clientY - box.top) / box.height),
  };
}

// The point after an arrow key press, or null for any other key.
export function movePoint(point: FocalPoint, key: string, shift: boolean): FocalPoint | null {
  const step = shift ? BIG_STEP : STEP;
  const moves: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const move = moves[key];
  if (move === undefined) {
    return null;
  }
  return {
    focalX: clamp(point.focalX + move[0]),
    focalY: clamp(point.focalY + move[1]),
  };
}

// A fraction (0.35) as a whole percentage between 0 and 100 (35). An empty
// box (no width or height) gives NaN: the center.
function toPercentage(fraction: number): number {
  return Number.isFinite(fraction) ? clamp(Math.round(fraction * 100)) : 50;
}

function clamp(percentage: number): number {
  return Math.min(100, Math.max(0, percentage));
}
