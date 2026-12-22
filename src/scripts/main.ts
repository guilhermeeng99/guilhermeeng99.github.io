import { initAssistant } from './assistant';
import { initExpanders } from './expanders';
import { initNav } from './nav';
import { initStrip } from './strip';
import { initTheme } from './theme';

initTheme();
initNav();
initExpanders();
initStrip();

// The motion layer (GSAP, Lenis) is a separate chunk, fetched only when the head script allowed
// motion: the page passes `animated` to BaseLayout and reduced motion is off. If the chunk fails to
// load, drop the pre-states right away instead of waiting for the 3s failsafe.
const root = document.documentElement;
if (root.classList.contains('motion')) {
  import('./motion/index')
    .then(({ startMotion }) => startMotion())
    .catch((error: unknown) => {
      console.error(error);
      root.classList.remove('motion');
    });
}

// Last and guarded on purpose: the chat is an extra, so nothing in it may stop the code above.
try {
  initAssistant();
} catch (error) {
  console.error(error);
}
