import { initExpanders } from './expanders';
import { initNav } from './nav';
import { initTheme } from './theme';

initTheme();
initNav();
initExpanders();

// The motion layer (GSAP, Lenis) is a separate chunk, fetched only when the head script allowed
// motion. If the chunk fails to load, drop the pre-states right away instead of waiting for the
// 3s failsafe.
const root = document.documentElement;
// The motion layer choreographs the home page around its hero. Pages without one (the 404) have
// nothing to animate, so they drop the pre-states instead of failing on missing targets.
const hasHero = document.querySelector('[data-hero]') !== null;
if (!hasHero) root.classList.remove('motion');
if (hasHero && root.classList.contains('motion')) {
  import('./motion/index')
    .then(({ startMotion }) => startMotion())
    .catch((error: unknown) => {
      console.error(error);
      root.classList.remove('motion');
    });
}
