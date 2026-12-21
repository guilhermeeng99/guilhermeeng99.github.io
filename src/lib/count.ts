/** A display value split into its animatable number and the text that follows it. */
export interface ParsedCount {
  readonly value: number;
  readonly suffix: string;
  /** Decimal places in the source, so "4.5M+" animates as 0.0 → 4.5, never rounded to 5. */
  readonly decimals: number;
}

/**
 * Splits a stat like "12M+" into the number the counter animates and its suffix.
 * Returns null when the value does not start with a number (it is then shown as-is).
 *
 * @param display the final value as written in the content (e.g. "12M+", "4.5M+", "14")
 * @example parseCount('12M+') // { value: 12, suffix: 'M+', decimals: 0 }
 */
export function parseCount(display: string): ParsedCount | null {
  const match = display.trim().match(/^(\d+(?:\.(\d+))?)(.*)$/);
  if (!match?.[1]) return null;
  return {
    value: Number.parseFloat(match[1]),
    suffix: match[3] ?? '',
    decimals: match[2]?.length ?? 0,
  };
}

/**
 * Renders an in-between counter frame with the source's precision and suffix.
 *
 * @example formatCount(6.4, { value: 12, suffix: 'M+', decimals: 0 }) // '6M+'
 */
export function formatCount(current: number, parsed: ParsedCount): string {
  return `${current.toFixed(parsed.decimals)}${parsed.suffix}`;
}
