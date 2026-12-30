import { test as base, expect, type Page } from '@playwright/test';

/** Every section id, in page order. */
export const SECTION_IDS = [
  'top',
  'about',
  'projects',
  'recognition',
  'experience',
  'recommendations',
  'skills',
  'articles',
  'contact',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** The sections with a link in the nav. */
export const NAV_SECTIONS = [
  'about',
  'projects',
  'experience',
  'skills',
  'contact',
] as const satisfies readonly SectionId[];

interface ConsoleGuard {
  /** Tolerate console errors matching this pattern for the rest of the test. */
  allow: (pattern: RegExp) => void;
}

/**
 * Every test fails on a console error or an uncaught page error, so a broken script cannot hide
 * behind an otherwise green assertion.
 */
export const test = base.extend<{ consoleGuard: ConsoleGuard }>({
  consoleGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      const allowed: RegExp[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await use({ allow: (pattern) => allowed.push(pattern) });
      expect(errors.filter((error) => !allowed.some((pattern) => pattern.test(error)))).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Elements under main the visitor would see but that are (still) faded out. */
export function faintElements(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('main *'))
      // The scroll cue's chevrons pulse on purpose. Without their animation they count again.
      .filter((el) => !(el.matches('.scroll-cue path') && el.getAnimations().length > 0))
      // Shows only under the mouse, and repeats what the foot of every card always says.
      .filter(
        (el) => !(el.matches('.cursor-label') && getComputedStyle(el).visibility === 'hidden'),
      )
      // display:none subtrees are not shown at all, so their opacity says nothing.
      .filter((el) => el.checkVisibility() && Number(getComputedStyle(el).opacity) < 1)
      .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
  );
}

/** Scrolls down in viewport-sized steps until the end, letting scroll-triggered reveals fire. */
export async function scrollThroughPage(page: Page): Promise<void> {
  const step = page.viewportSize()?.height ?? 800;
  for (let guard = 0; guard < 60; guard += 1) {
    const atEnd = await page.evaluate((dy) => {
      window.scrollBy(0, dy);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    }, step * 0.6);
    if (atEnd) return;
    // One frame per step so IntersectionObserver and ScrollTrigger see each position.
    await page.evaluate(() => new Promise(requestAnimationFrame));
  }
}

/**
 * Passes once the section's top sits just under the nav, or the page cannot scroll further
 * (the last section is shorter than the viewport).
 */
export async function expectScrolledTo(page: Page, id: SectionId): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate((sectionId) => {
          const top = document.getElementById(sectionId)?.getBoundingClientRect().top ?? NaN;
          const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
          return (top >= -4 && top <= 120) || (atBottom && top < window.innerHeight);
        }, id),
      { message: `#${id} should be scrolled near the top` },
    )
    .toBe(true);
}
