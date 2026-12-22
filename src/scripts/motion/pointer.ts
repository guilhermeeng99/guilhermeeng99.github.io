import { gsap } from 'gsap';
import { hasFinePointer, queryAll } from '../dom';

/** Max tilt in degrees: project cards are large, so they lean less than small cards. */
const PROJECT_TILT = 2.5;
const CARD_TILT = 4;
/** How far a magnetic button follows the pointer, as a share of the offset from its center. */
const MAGNET_X = 0.28;
const MAGNET_Y = 0.38;

function initTilt(el: HTMLElement): void {
  gsap.set(el, { transformPerspective: 900 });
  const tween = { duration: 0.6, ease: 'power3.out' };
  const rotateX = gsap.quickTo(el, 'rotationX', tween);
  const rotateY = gsap.quickTo(el, 'rotationY', tween);
  const max = el.classList.contains('project') ? PROJECT_TILT : CARD_TILT;
  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotateX(-py * 2 * max);
    rotateY(px * 2 * max);
  });
  el.addEventListener('pointerleave', () => {
    rotateX(0);
    rotateY(0);
  });
}

function initMagnetic(el: HTMLElement): void {
  const tween = { duration: 0.5, ease: 'power3.out' };
  const moveX = gsap.quickTo(el, 'x', tween);
  const moveY = gsap.quickTo(el, 'y', tween);
  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    moveX((event.clientX - rect.left - rect.width / 2) * MAGNET_X);
    moveY((event.clientY - rect.top - rect.height / 2) * MAGNET_Y);
  });
  // Snap back with a little elastic overshoot, as if released. 'auto' only takes over x and y:
  // `true` would also kill a reveal still fading the button in, leaving it stuck half transparent.
  el.addEventListener('pointerleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)', overwrite: 'auto' });
  });
}

/** Card tilt and magnetic buttons, only for hover-capable fine pointers (never touch). */
export function initPointer(): void {
  if (!hasFinePointer()) return;
  queryAll('[data-tilt]').forEach(initTilt);
  queryAll('[data-magnetic]').forEach(initMagnetic);
}
