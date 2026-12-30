interface Size {
  readonly width: number;
  readonly height: number;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Below the pointer, clear of the arrow drawn by the system. */
const GAP = 22;
/** Smallest distance kept from the sides of the window. */
const EDGE = 12;

/**
 * Where the top left corner of a label that follows the pointer goes: centered under it, moved
 * inwards near the sides of the window and above the pointer when there is no room below.
 *
 * @param pointer Pointer position inside the window.
 * @param label Size of the label.
 * @param view Size of the window.
 * @example
 * labelSpot({ x: 500, y: 300 }, { width: 100, height: 40 }, { width: 1440, height: 900 });
 * // { x: 450, y: 322 }
 */
export function labelSpot(pointer: Point, label: Size, view: Size): Point {
  const farthest = view.width - label.width - EDGE;
  const x = Math.max(EDGE, Math.min(pointer.x - label.width / 2, farthest));
  const below = pointer.y + GAP;
  const fits = below + label.height + EDGE <= view.height;
  return { x, y: fits ? below : pointer.y - label.height - EDGE };
}
