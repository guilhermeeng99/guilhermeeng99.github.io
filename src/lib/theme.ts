/** The two themes the site supports. Light is the identity (owner decision), so it is the default. */
export type Theme = 'light' | 'dark';

/** localStorage key holding the visitor's explicit choice. */
export const THEME_STORAGE_KEY = 'theme';

/**
 * Resolves the theme to render from the stored value. `prefers-color-scheme` is ignored on
 * purpose: the site always opens light until the visitor picks dark with the toggle.
 *
 * @param stored raw `localStorage.theme` value (null when unset or storage is blocked)
 * @example resolveTheme(localStorage.getItem('theme')) // 'light' | 'dark'
 */
export function resolveTheme(stored: string | null): Theme {
  return stored === 'dark' ? 'dark' : 'light';
}

/**
 * The theme the toggle switches to from the current one.
 *
 * @example otherTheme('light') // 'dark'
 */
export function otherTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

/**
 * Reads a raw color custom property (e.g. `--paper`) from CSS source. Lets `<meta theme-color>`
 * and the manifest reuse the values in tokens.css instead of repeating hex codes elsewhere.
 *
 * @param css stylesheet source text
 * @param name property name without the leading dashes
 * @example readTokenColor(':root{--ink:#161412}', 'ink') // '#161412'
 */
export function readTokenColor(css: string, name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{3,8})\\s*;`));
  if (!match?.[1]) throw new Error(`Token --${name} not found`);
  return match[1].toUpperCase();
}
