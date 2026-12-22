/**
 * Every other item, starting right after the given position and wrapping around the end. The first
 * is therefore the next one and the last is the previous one.
 *
 * @param items The full list, in reading order.
 * @param index Position of the current item.
 * @example othersAfter(['a', 'b', 'c', 'd'], 1) // ['c', 'd', 'a']
 */
export function othersAfter<T>(items: readonly T[], index: number): T[] {
  return [...items.slice(index + 1), ...items.slice(0, index)];
}
