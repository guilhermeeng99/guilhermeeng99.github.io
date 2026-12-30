import { gsap } from 'gsap';
import { labelSpot } from '~/lib/label-spot';
import { hasFinePointer, queryAll } from '../dom';
import { required } from './shared';

interface CursorLabel {
  readonly follow: (event: PointerEvent) => void;
  readonly hide: (duration?: number) => void;
}

function fade(el: HTMLElement, on: boolean, duration = 0.25): void {
  const to = { autoAlpha: on ? 1 : 0, scale: on ? 1 : 0.8 };
  gsap.to(el, { ...to, duration, ease: 'power2.out', overwrite: 'auto' });
}

function spotFor(el: HTMLElement, event: PointerEvent): { x: number; y: number } {
  const size = { width: el.offsetWidth, height: el.offsetHeight };
  // Not innerWidth, which counts the strip under a scrollbar that takes space.
  const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
  return labelSpot({ x: event.clientX, y: event.clientY }, size, view);
}

function createLabel(el: HTMLElement): CursorLabel {
  fade(el, false, 0);
  const trail = { duration: 0.35, ease: 'power3.out' };
  const moveX = gsap.quickTo(el, 'x', trail);
  const moveY = gsap.quickTo(el, 'y', trail);
  let shown = false;
  return {
    follow(event) {
      const { x, y } = spotFor(el, event);
      // Appears in place, since trailing from its last spot would make it fly in. While any of it
      // still shows it trails: between two cards it fades for a moment, and would jump instead.
      const isGone = Number(gsap.getProperty(el, 'opacity')) === 0;
      moveX(x, isGone ? x : undefined);
      moveY(y, isGone ? y : undefined);
      if (!shown) fade(el, true);
      shown = true;
    },
    hide(duration) {
      fade(el, false, duration);
      shown = false;
    },
  };
}

/** The mouse can be on a card that waits, invisible, for its entrance: nothing to point at yet. */
function isWaiting(card: HTMLElement): boolean {
  return getComputedStyle(card).opacity === '0';
}

/**
 * The "View project" label that follows the mouse over the project cards. One label for all of
 * them, outside the cards, which would clip it at their edges and tilt it with them.
 */
export function initCursorLabel(): void {
  if (!hasFinePointer()) return;
  const label = createLabel(required<HTMLElement>('.cursor-label'));

  for (const card of queryAll('.project')) {
    const onPointer = (event: PointerEvent): void => {
      // A laptop with a touch screen has a mouse too, but a tap must not leave the label behind.
      if (event.pointerType === 'touch' || isWaiting(card)) return;
      label.follow(event);
    };
    // Enter as well as move: scrolling with a still mouse only sends the first.
    card.addEventListener('pointerenter', onPointer);
    card.addEventListener('pointermove', onPointer);
    card.addEventListener('pointerleave', () => label.hide());
  }
  // Coming back from a project restores this page as it was left, so nothing may be mid-fade.
  window.addEventListener('pagehide', () => label.hide(0));
}
