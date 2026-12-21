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
if (root.classList.contains('motion')) {
  import('./motion/index')
    .then(({ startMotion }) => startMotion())
    .catch((error: unknown) => {
      console.error(error);
      root.classList.remove('motion');
    });
}
