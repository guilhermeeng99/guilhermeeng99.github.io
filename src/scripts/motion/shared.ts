/** The signature ease of the approved mockup: fast start, long soft landing. */
export const EASE = 'power4.out';

/** Finds a required element or throws, so a markup change fails into the visible fallback. */
export function required<T extends Element>(selector: string, scope: ParentNode = document): T {
  const el = scope.querySelector<T>(selector);
  if (!el) throw new Error(`Motion target missing: ${selector}`);
  return el;
}
