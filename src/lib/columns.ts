/**
 * Splits a list in two consecutive columns of similar height, so cards of very different sizes
 * leave no holes and the DOM keeps the reading order (which is also the one-column order).
 *
 * @param items - Cards in reading order.
 * @param weigh - Approximate height of one card, in any unit.
 * @returns The first and second column. Ties favor the shorter first column.
 * @example splitColumns([3, 1, 2], (n) => n) // [[3], [1, 2]]
 */
export function splitColumns<T>(items: readonly T[], weigh: (item: T) => number): [T[], T[]] {
  const total = items.reduce((sum, item) => sum + weigh(item), 0);
  let split = 0;
  let first = 0;
  let smallestGap = total;
  let running = 0;
  for (const item of items) {
    running += weigh(item);
    first += 1;
    const gap = Math.abs(total - 2 * running);
    if (gap < smallestGap) {
      smallestGap = gap;
      split = first;
    }
  }
  return [items.slice(0, split), items.slice(split)];
}
