import { prefersReducedMotion, queryAll } from './dom';

/** Share of the visible width each arrow click moves, so the last card seen stays in view. */
const STEP = 0.8;

/**
 * Wires the arrows of the "More projects" strip. The strip itself is a native scroller, so swipe,
 * trackpad and keyboard work without this. An arrow with nowhere to go is marked aria-disabled
 * rather than disabled, which would drop the keyboard focus it holds.
 */
export function initStrip(): void {
  const strip = document.getElementById('moreStrip');
  if (!strip) return;
  const arrows = queryAll('[data-strip-step]').map((button) => ({
    button,
    direction: Number(button.dataset.stripStep),
  }));

  const update = (): void => {
    const end = strip.scrollWidth - strip.clientWidth;
    for (const { button, direction } of arrows) {
      const done = direction < 0 ? strip.scrollLeft <= 1 : strip.scrollLeft >= end - 1;
      button.setAttribute('aria-disabled', String(done));
    }
  };

  for (const { button, direction } of arrows) {
    button.addEventListener('click', () => {
      strip.scrollBy({
        left: direction * strip.clientWidth * STEP,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  }
  strip.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(strip);
}
