import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatCount, type ParsedCount, parseCount } from '~/lib/count';
import { queryAll } from '../dom';

function countUp(el: HTMLElement, parsed: ParsedCount, finalText: string): void {
  const state = { value: 0 };
  gsap.to(state, {
    value: parsed.value,
    duration: 1.8,
    ease: 'power3.out',
    onUpdate: () => {
      el.textContent = formatCount(state.value, parsed);
    },
    // End on the authored text, so the final frame never differs from the static HTML.
    onComplete: () => {
      el.textContent = finalText;
    },
  });
}

/** Stats count up from zero (keeping decimals and suffix) when they enter the viewport. */
export function initCounters(): void {
  for (const el of queryAll('[data-count]')) {
    const finalText = el.getAttribute('data-count') ?? '';
    const parsed = parseCount(finalText);
    if (!parsed) continue;
    el.textContent = formatCount(0, parsed);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => countUp(el, parsed, finalText),
    });
  }
}

/** Fallback: put the authored values back if motion fails after zeroing the counters. */
export function restoreCounters(): void {
  for (const el of queryAll('[data-count]')) {
    el.textContent = el.getAttribute('data-count') ?? el.textContent;
  }
}
