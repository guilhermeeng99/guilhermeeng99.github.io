import { queryAll } from './dom';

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

function isExpanded(toggle: HTMLElement): boolean {
  return toggle.getAttribute('aria-expanded') === 'true';
}

function initDetails(): void {
  for (const toggle of queryAll('.details-toggle')) {
    const wrap = toggle.parentElement;
    const panel = wrap?.querySelector<HTMLElement>('.details-panel');
    if (!wrap || !panel) continue;
    panel.inert = true;
    toggle.addEventListener('click', () => setOpen(wrap, panel, toggle, !isExpanded(toggle)));
  }
}

function initOthers(): void {
  const toggle = document.getElementById('othersToggle');
  const others = document.getElementById('others');
  if (!toggle || !others) return;
  others.inert = true;
  toggle.addEventListener('click', () => {
    const open = !isExpanded(toggle);
    if (open) onOthersOpen?.();
    setOpen(others, others, toggle, open);
  });
}

/**
 * Wires every "What I did in this project" toggle and the "Other Projects" toggle. The HTML
 * ships them expanded for no-JS visitors; this marks the collapsed ones inert.
 */
export function initExpanders(): void {
  initDetails();
  initOthers();
}
