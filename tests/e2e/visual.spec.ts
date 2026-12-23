import type { Page } from '@playwright/test';
import { THEME_STORAGE_KEY, type Theme } from '~/lib/theme';
import { expect, test } from './fixtures';

interface VisualCase {
  name: string;
  path?: string;
  width: number;
  height: number;
  theme: Theme;
}

const CASES: readonly VisualCase[] = [
  { name: 'home-390-light', width: 390, height: 844, theme: 'light' },
  { name: 'home-768-light', width: 768, height: 1024, theme: 'light' },
  { name: 'home-1440-light', width: 1440, height: 900, theme: 'light' },
  { name: 'home-1440-dark', width: 1440, height: 900, theme: 'dark' },
  { name: 'recognition-390-light', path: '/recognition/', width: 390, height: 844, theme: 'light' },
  {
    name: 'recognition-1440-light',
    path: '/recognition/',
    width: 1440,
    height: 900,
    theme: 'light',
  },
  { name: 'project-390-light', path: '/projects/rabit/', width: 390, height: 844, theme: 'light' },
  {
    name: 'project-1440-light',
    path: '/projects/rabit/',
    width: 1440,
    height: 900,
    theme: 'light',
  },
];

// Reduced motion renders the final layout with no reveal pre-states, so shots are deterministic.
test.use({ reducedMotion: 'reduce' });

/** Seeded before load, so the head script paints the theme directly (no toggle, no cross-fade). */
async function seedTheme(page: Page, theme: Theme): Promise<void> {
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), {
    key: THEME_STORAGE_KEY,
    value: theme,
  });
}

/** Lazy images below the fold never load in a full-page shot unless forced to. */
async function settleAssets(page: Page): Promise<void> {
  await page.evaluate(() => {
    for (const img of Array.from(document.images)) img.loading = 'eager';
  });
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  );
  // Downloaded is not drawn yet: undecoded images came out blank in a shot of a busy CI machine.
  await page.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())));
  await page.evaluate(() => document.fonts.ready);
}

const CHAT_CASES = CASES.filter(({ name }) => /^home-(390|1440)/.test(name)).concat({
  name: 'home-390-dark',
  width: 390,
  height: 844,
  theme: 'dark',
});

for (const { name, width, height, theme } of CHAT_CASES) {
  const shot = name.replace('home', 'chat');
  test(shot, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seedTheme(page, theme);
    await page.goto('/');
    const chat = page.locator('#assistant');
    // Follows the published setting, so that turning the chat off never blocks its own deploy.
    test.skip((await chat.count()) === 0, 'The chat is off');
    await page.route(`${await chat.getAttribute('data-endpoint')}**`, (route) =>
      route.fulfill({
        json: { status: 'online' },
        headers: { 'Access-Control-Allow-Origin': '*' },
      }),
    );
    await page.locator('#assistantBtn').click();
    await expect(chat).toHaveAttribute('data-status', 'online');
    await page.evaluate(() => document.fonts.ready);
    await expect(chat).toHaveScreenshot(`${shot}.png`);
  });
}

for (const visual of CASES) {
  test(visual.name, async ({ page }) => {
    await page.setViewportSize({ width: visual.width, height: visual.height });
    await seedTheme(page, visual.theme);
    await page.goto(visual.path ?? '/', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', visual.theme);
    await settleAssets(page);
    await expect(page).toHaveScreenshot(`${visual.name}.png`, { fullPage: true });
  });
}
