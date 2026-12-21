import { otherTheme, resolveTheme, THEME_STORAGE_KEY, type Theme } from '~/lib/theme';
import { prefersReducedMotion } from './dom';

const CROSS_FADE_MS = 450;
const root = document.documentElement;
let fadeTimer: number | undefined;

function currentTheme(): Theme {
  return resolveTheme(root.getAttribute('data-theme'));
}

/** Storage can throw (Safari private mode, blocked cookies); the toggle must still work. */
function persist(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The choice simply is not remembered.
  }
}

/** The browser chrome follows the theme; BaseLayout puts both colors on the meta tag. */
function syncThemeColor(theme: Theme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const color = meta?.dataset[theme];
  if (meta && color) meta.content = color;
}

/** A short color cross-fade so the palette swap is not a hard cut (skipped for reduced motion). */
function crossFade(): void {
  if (prefersReducedMotion()) return;
  root.classList.add('theme-anim');
  window.clearTimeout(fadeTimer);
  fadeTimer = window.setTimeout(() => root.classList.remove('theme-anim'), CROSS_FADE_MS);
}

function applyTheme(theme: Theme, button: HTMLElement): void {
  root.setAttribute('data-theme', theme);
  button.setAttribute('aria-pressed', String(theme === 'dark'));
  syncThemeColor(theme);
}

/** Wires the light/dark toggle. The initial theme was already applied by the head script. */
export function initTheme(): void {
  const button = document.getElementById('themeBtn');
  if (!button) return;
  applyTheme(currentTheme(), button);
  button.addEventListener('click', () => {
    crossFade();
    const next = otherTheme(currentTheme());
    applyTheme(next, button);
    persist(next);
  });
}
