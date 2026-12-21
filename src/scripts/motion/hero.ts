import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { scramble } from './scramble';
import { EASE, required } from './shared';

/** Matches --r-lg on the photo frame; clip-path needs it to keep the corners during the wipe. */
const PHOTO_RADIUS = '14px';

function splitName(): SplitText {
  const name = required<HTMLElement>('.hero-name');
  return SplitText.create(name, { type: 'lines,chars', mask: 'lines', linesClass: 'line-mask' });
}

/** Photo: bottom-up clip wipe with the image settling from a zoom. */
function photoTweens(tl: gsap.core.Timeline): void {
  const photo = required<HTMLElement>('.hero-photo');
  const clip = (top: string) => `inset(${top} 0% 0% 0% round ${PHOTO_RADIUS})`;
  tl.fromTo(
    photo,
    { clipPath: clip('100%') },
    { clipPath: clip('0%'), duration: 1.4, ease: 'expo.inOut' },
    0.1,
  ).from(required('img', photo), { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0.35);
}

/** Text, CTAs and socials arrive in a staggered cascade after the name starts. */
function textTweens(tl: gsap.core.Timeline): void {
  const role = required<HTMLElement>('[data-scramble-hero]');
  tl.from(
    '.hero-role',
    { opacity: 0, y: 14, duration: 0.8, onStart: () => scramble(role, 900) },
    0.65,
  )
    // The description is the LCP element, so it is painted from the first frame (no opacity
    // pre-state) and only rises into place; fading it in would push LCP past the budget.
    .from('.hero-desc', { y: 22, duration: 1 }, 0.8)
    .from('.hero-ctas .btn', { opacity: 0, y: 20, duration: 0.9, stagger: 0.08 }, 0.95)
    .from(
      '.hero-socials .icon-btn',
      { opacity: 0, y: 14, scale: 0.9, duration: 0.8, stagger: 0.06 },
      1.1,
    )
    .from('.scroll-cue', { opacity: 0, duration: 0.8 }, 1.4);
}

/**
 * Nav items start hidden in CSS (html.motion pre-state in global.css) and tween to visible. A
 * from() here made them blink: the nav was already painted at full opacity when the tween
 * snapped it to 0. Explicit start values keep GSAP from reading the CSS transform matrix.
 */
function navTweens(tl: gsap.core.Timeline): void {
  tl.fromTo(
    '.nav-inner > *',
    { opacity: 0, y: -12 },
    { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 },
    0.3,
  );
}

/**
 * The first-viewport entrance: name characters rise inside line masks (reverted after, so the
 * h1 is plain text again), then photo, role decode and the rest in a cascade.
 */
export function initHero(): void {
  const split = splitName();
  // Lift the CSS pre-state first so every .from() below records opacity 1 as its end value.
  gsap.set('[data-hero]', { opacity: 1 });
  const tl = gsap.timeline({ defaults: { ease: EASE } });
  tl.from(
    split.chars,
    { yPercent: 115, duration: 1.15, stagger: 0.035, onComplete: () => split.revert() },
    0.15,
  );
  photoTweens(tl);
  textTweens(tl);
  navTweens(tl);
}
