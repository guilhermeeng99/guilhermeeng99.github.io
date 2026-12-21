import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { queryAll } from '../dom';
import { registerMenuOpenHook } from '../nav';
import { EASE } from './shared';

/** Section titles: lines rise inside masks, then the split is reverted to plain text. */
export function initSplitTitles(): void {
  for (const heading of queryAll('[data-split]')) {
    const split = SplitText.create(heading, { type: 'lines', mask: 'lines' });
    gsap.from(split.lines, {
      yPercent: 105,
      duration: 1.1,
      ease: EASE,
      stagger: 0.1,
      onComplete: () => split.revert(),
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
    });
  }
}

/** [data-rise] blocks start from their CSS pre-state (html.motion) and rise in batches. */
export function initRise(): void {
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: EASE,
        stagger: 0.08,
        overwrite: 'auto',
      }),
  });
}

/**
 * Chip lists stagger in. The trigger is the parent card because the card itself is still offset
 * by its own rise when positions are measured.
 */
export function initChips(scope: ParentNode): void {
  for (const list of queryAll('.chips', scope)) {
    ScrollTrigger.create({
      trigger: list.closest('.card') ?? list,
      start: 'top 85%',
      once: true,
      onEnter: () =>
        gsap.to(list.children, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.025,
          delay: 0.35,
        }),
    });
  }
}

/** Mobile menu links slide in each time the menu opens (fromTo, so reopening mid-tween is safe). */
export function initMenuReveal(): void {
  registerMenuOpenHook((links) => {
    gsap.fromTo(
      links,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out', overwrite: true },
    );
  });
}
