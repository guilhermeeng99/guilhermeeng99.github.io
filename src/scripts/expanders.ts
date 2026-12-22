/**
 * Animates a panel's height change. Called after the open class is toggled, with the height the
 * panel had before; it must leave no inline height behind when done.
 */
export type HeightTween = (panel: HTMLElement, fromHeight: number, open: boolean) => void;

let heightTween: HeightTween | null = null;
let onOthersOpen: (() => void) | null = null;

/** The motion layer registers its GSAP tween here; without it the change is instant. */
export function registerHeightTween(fn: HeightTween): void {
  heightTween = fn;
}

/** Lets the motion layer stagger the other project cards in the first time they open. */
export function registerOthersOpenHook(fn: () => void): void {
  onOthersOpen = fn;
}

/**
 * Opens or closes a collapsible region. The CSS under html.js collapses `wrap` unless it has
 * .is-open; `inert` keeps hidden links out of the tab order and the accessibility tree.
 */
export function setOpen(wrap: HTMLElement, panel: HTMLElement, toggle: HTMLElement, open: boolean) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  const fromHeight = panel.offsetHeight;
  wrap.classList.toggle('is-open', open);
  heightTween?.(panel, fromHeight, open);
}

/** Session only: a new visit starts with the list collapsed. */
const OTHERS_KEY = 'othersOpen';

// Storage throws when the browser blocks it; the list then just starts collapsed.
function readOthersOpen(): boolean {
  try {
    return sessionStorage.getItem(OTHERS_KEY) === 'true';
  } catch {
    return false;
  }
}

function storeOthersOpen(open: boolean): void {
  try {
    sessionStorage.setItem(OTHERS_KEY, String(open));
  } catch {}
}

/**
 * Reopens the list for a visitor coming back from a project page, so the scroll position the
 * browser restores still points at the same card. Scroll anchoring is off meanwhile: it would
 * follow the section below the list as the list grows.
 */
function restoreOthers(others: HTMLElement, toggle: HTMLElement): void {
  const root = document.documentElement;
  root.style.overflowAnchor = 'none';
  setOpen(others, others, toggle, true);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => root.style.removeProperty('overflow-anchor'));
  });
}

function isExpanded(toggle: HTMLElement): boolean {
  return toggle.getAttribute('aria-expanded') === 'true';
}

/**
 * Wires the "Other Projects" toggle. The HTML ships the list expanded for no-JS visitors; this
 * marks the collapsed one inert, or reopens it if it was open earlier in this session.
 */
export function initExpanders(): void {
  const toggle = document.getElementById('othersToggle');
  const others = document.getElementById('others');
  if (!toggle || !others) return;
  others.inert = true;
  if (readOthersOpen()) restoreOthers(others, toggle);
  toggle.addEventListener('click', () => {
    const open = !isExpanded(toggle);
    if (open) onOthersOpen?.();
    setOpen(others, others, toggle, open);
    storeOthersOpen(open);
  });
}
