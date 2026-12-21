/**
 * Whole years of professional experience between a career start month and a given date.
 *
 * The site is static, so this runs at build time; a scheduled monthly rebuild in CI keeps the
 * number current without manual edits.
 *
 * @param start the month the career started (only year and month are used)
 * @param now the moment to measure at, normally the build time
 * @example yearsOfExperience({ year: 2018, month: 2 }, new Date(2026, 11, 21)) // 8
 */
export function yearsOfExperience(start: CareerStart, now: Date): number {
  const months = (now.getFullYear() - start.year) * 12 + (now.getMonth() + 1 - start.month);
  return Math.max(0, Math.floor(months / 12));
}

/** A calendar month, 1-based (February is 2) to read like the résumé dates. */
export interface CareerStart {
  readonly year: number;
  readonly month: number;
}
