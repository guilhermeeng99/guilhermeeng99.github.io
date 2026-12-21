import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { queryAll } from '../dom';
import { EASE, required } from './shared';

/** The vertical line draws itself as the timeline scrolls through the reading band. */
function scrubFill(timeline: HTMLElement): void {
  gsap.fromTo(
    required('.tl-fill', timeline),
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 75%', scrub: 0.6 },
    },
  );
}

/** Entries rise in batches; each dot pops a beat after its entry. */
function revealItems(timeline: HTMLElement): void {
  ScrollTrigger.batch(queryAll('.tl-item', timeline), {
    start: 'top 85%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.12 });
      const dots = batch.map((item) => item.querySelector('.tl-dot'));
      gsap.to(dots, { scale: 1, duration: 0.7, ease: 'back.out(3)', stagger: 0.12, delay: 0.15 });
    },
  });
}

function revealColumnHeads(): void {
  for (const head of queryAll('.col-head')) {
    gsap.fromTo(
      head.children,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: EASE,
        scrollTrigger: { trigger: head, start: 'top 90%', once: true },
      },
    );
  }
}

export function initTimelines(): void {
  for (const timeline of queryAll('.timeline')) {
    scrubFill(timeline);
    revealItems(timeline);
  }
  revealColumnHeads();
}
