import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { resumeJump } from '../nav';
import { initCounters, restoreCounters } from './counters';
import { initCursorLabel } from './cursor-label';
import { initHero } from './hero';
import { initPointer } from './pointer';
import { initProjects } from './projects';
import { initChips, initMenuReveal, initRise, initSplitTitles } from './reveals';
import { initScramble } from './scramble';
import { initTimelines } from './timeline';

declare global {
  interface Window {
    /** Read by the head failsafe: unset after 3s means "drop .motion, show everything". */
    __motionReady?: boolean;
  }
}

/** Upper bound on waiting for web fonts before splitting text into lines. */
const FONT_WAIT_MS = 1200;
/** Every element a motion pre-state (global.css) or a tween can leave hidden or moved. */
const ANIMATED =
  '[data-hero], [data-rise], [data-split], .chip, .tl-item, .tl-dot, .tl-fill, .project, .media, .media img, .others-cta, .col-head > *, .nav-inner > *, .scroll-cue, .mobile-menu a';

const root = document.documentElement;

/** SplitText measures line breaks, so it must run with the real faces (or after a short cap). */
function fontsSettled(): Promise<unknown> {
  if (document.fonts.status === 'loaded') return Promise.resolve();
  const cap = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  return Promise.race([document.fonts.ready, cap]);
}

function runModules(): void {
  // Hero first: it holds the LCP element, so its timeline should start as early as possible.
  initHero();
  initScramble();
  initSplitTitles();
  initRise();
  initMenuReveal();
  initCounters();
  initProjects();
  initTimelines();
  const skills = document.getElementById('skills');
  if (skills) initChips(skills);
  initPointer();
  initCursorLabel();
}

/** Trigger positions depend on final layout; images and late fonts can still shift it. */
function refreshAfterLoad(): void {
  if (document.readyState === 'complete') ScrollTrigger.refresh();
  else window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

/** Never leave content hidden: finish every tween, clear inline styles, drop the pre-states. */
function revealEverything(error: unknown): void {
  console.error(error);
  // Finish tweens before killing triggers: killing a ScrollTrigger also kills its tween, which
  // would leave a from() (the masked title lines) stuck at its hidden start and skip the
  // onComplete that reverts the SplitText wrappers.
  for (const tween of gsap.globalTimeline.getChildren(true, true, false)) tween.progress(1);
  for (const trigger of ScrollTrigger.getAll()) trigger.kill();
  gsap.set(ANIMATED, { clearProps: 'opacity,transform,clipPath' });
  restoreCounters();
  root.classList.remove('motion');
  window.__motionReady = true;
}

/**
 * Starts the motion layer. Only imported when html has .motion (JS on, reduced motion off), so
 * reduced-motion visitors never download GSAP.
 */
export async function startMotion(): Promise<void> {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // Without this, GSAP compresses time after a stall (tab switch, heavy frame) and tweens jump.
  gsap.ticker.lagSmoothing(0);
  await fontsSettled();
  // The head failsafe already revealed everything; animating it now would make it flash.
  if (!root.classList.contains('motion')) return;
  ScrollTrigger.addEventListener('refresh', resumeJump);
  try {
    runModules();
    window.__motionReady = true;
    refreshAfterLoad();
  } catch (error) {
    revealEverything(error);
  }
}
