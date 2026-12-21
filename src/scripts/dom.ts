/** All matches of a selector as a real array (NodeList has no map/filter in older engines). */
export function queryAll<T extends Element = HTMLElement>(
  selector: string,
  scope: ParentNode = document,
): T[] {
  return Array.from(scope.querySelectorAll<T>(selector));
}

/** True when the device hovers with a precise pointer (mouse, trackpad), not touch. */
export function hasFinePointer(): boolean {
  return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/** Read at call time so a change in OS settings is honored without a reload. */
export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
