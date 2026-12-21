import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { queryAll } from '../dom';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#';
/** Characters that stay put while decoding, so word shapes and separators read early. */
const STABLE = new Set([' ', '·']);

const finalText = new WeakMap<HTMLElement, string>();
const running = new WeakMap<HTMLElement, gsap.core.Tween>();

function randomGlyph(): string {
  return GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
}

/** The text at a given decode progress: resolved prefix, random glyphs after it. */
function decodeFrame(text: string, progress: number): string {
  const shown = Math.floor(progress * text.length);
  return Array.from(text, (char, i) => (i < shown || STABLE.has(char) ? char : randomGlyph())).join(
    '',
  );
}

/**
 * Decodes an element's text from random glyphs to its real value. Driven by a GSAP tween so it
 * shares the ticker with every other animation; replays cancel the previous run.
 */
export function scramble(el: HTMLElement, durationMs: number): void {
  const text = finalText.get(el) ?? el.textContent ?? '';
  finalText.set(el, text);
  running.get(el)?.kill();
  const state = { progress: 0 };
  const tween = gsap.to(state, {
    progress: 1,
    duration: durationMs / 1000,
    ease: 'none',
    onUpdate: () => {
      el.textContent = decodeFrame(text, state.progress);
    },
    onComplete: () => {
      el.textContent = text;
    },
  });
  running.set(el, tween);
}

/** Mono labels ([data-scramble]) decode once on entering the viewport and again on hover. */
export function initScramble(): void {
  for (const el of queryAll('[data-scramble]')) {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => scramble(el, 800),
    });
    el.addEventListener('mouseenter', () => scramble(el, 500));
  }
}
