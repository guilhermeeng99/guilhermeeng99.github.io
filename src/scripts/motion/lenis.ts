import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { hasFinePointer } from '../dom';
import { registerScroller } from '../nav';

const SCROLL_DURATION = 1.15;
const ANCHOR_DURATION = 1.4;

/** Exponential ease-out, the curve Lenis' own docs suggest (same as the mockup). */
function expoOut(t: number): number {
  return Math.min(1, 1.001 - 2 ** (-10 * t));
}

/**
 * Smooth scrolling for mouse and trackpad only: touch keeps native momentum. Lenis runs on the
 * GSAP ticker so scroll position and ScrollTrigger share one clock (no one-frame lag).
 */
export function initLenis(): void {
  if (!hasFinePointer()) return;
  const lenis = new Lenis({ duration: SCROLL_DURATION, easing: expoOut });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  registerScroller((y) => lenis.scrollTo(y, { duration: ANCHOR_DURATION }));
}
