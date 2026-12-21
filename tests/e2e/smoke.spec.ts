import type { Page } from '@playwright/test';
import {
  expect,
  expectScrolledTo,
  faintElements,
  SECTION_IDS,
  type SectionId,
  scrollThroughPage,
  test,
} from './fixtures';

const FEATURED_COUNT = 6;
const OTHER_COUNT = 11;
const NAV_SECTIONS: readonly SectionId[] = SECTION_IDS.filter((id) => id !== 'top');

async function openOtherProjects(page: Page): Promise<void> {
  const toggle = page.locator('#othersToggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
}

test.describe('page structure', () => {
  test('has one h1 and all six sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const id of SECTION_IDS) await expect(page.locator(`section#${id}`)).toHaveCount(1);
  });

  test('ships the Toptal verification anchor in the static HTML', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('id="toptal-verification"');
    expect(html).toContain('href="https://toptal.com/GdJa4L/worlds-top-talent"');
  });

  test('describes the owner as a JSON-LD Person', async ({ page }) => {
    await page.goto('/');
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const person = JSON.parse(raw ?? '');
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe('Guilherme Passos');
  });

  test('serves the résumé as a PDF', async ({ request }) => {
    const response = await request.get('/resume.pdf');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });
});

test.describe('navigation', () => {
  test('desktop nav links scroll to their sections', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The inline links are hidden below 768px.');
    await page.goto('/');
    for (const id of NAV_SECTIONS) {
      // No reload between clicks: the nav stays pinned, so every link is reachable mid-page.
      await page.locator(`#nav [data-target="${id}"]`).click();
      await expectScrolledTo(page, id);
    }
  });

  test('mobile menu opens, navigates and closes on Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button only shows below 768px.');
    await page.goto('/');
    const button = page.locator('#menuBtn');
    const menu = page.locator('#mobileMenu');

    await button.click();
    await expect(menu).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();

    // The nav stays pinned, so the menu button is still usable after navigating.
    await button.click();
    await menu.locator('[data-target="skills"]').click();
    await expect(menu).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expectScrolledTo(page, 'skills');
    await expect(button).toBeInViewport();
  });

  test('the nav stays pinned while scrolling down', async ({ page }) => {
    await page.goto('/');
    await page.mouse.wheel(0, 2400);
    await page.waitForTimeout(600);
    await expect(page.locator('#nav')).toBeInViewport();
    await expect(page.locator('#nav')).toHaveClass(/is-scrolled/);
  });
});

test.describe('expanders', () => {
  test('"Other Projects" reveals the remaining cards', async ({ page }) => {
    await page.goto('/');
    const others = page.locator('#others');
    // Collapsed panels are inert, which keeps their links out of the tab order.
    await expect(others).toHaveAttribute('inert', '');
    await openOtherProjects(page);
    await expect(others).not.toHaveAttribute('inert', '');
    const cards = others.locator('.project');
    await expect(cards).toHaveCount(OTHER_COUNT);
    for (const card of await cards.all()) await expect(card).toBeVisible();
  });

  test('every "What I did" expander opens', async ({ page }) => {
    await page.goto('/');
    await openOtherProjects(page);
    const toggles = page.locator('.details-toggle');
    await expect(toggles).toHaveCount(FEATURED_COUNT + OTHER_COUNT);
    for (const toggle of await toggles.all()) {
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      const panelId = await toggle.getAttribute('aria-controls');
      await expect(page.locator(`#${panelId} p`)).toBeVisible();
    }
  });
});

test.describe('theme', () => {
  test.use({ colorScheme: 'dark' });

  test('first visit is light even when the OS prefers dark', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('the toggle choice survives a reload', async ({ page }) => {
    await page.goto('/');
    await page.locator('#themeBtn').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows everything at once and never loads the motion chunk', async ({ page }) => {
    const motionRequests: string[] = [];
    page.on('request', (request) => {
      if (/\/motion\.[^/]*\.js$|gsap/.test(request.url())) motionRequests.push(request.url());
    });
    await page.goto('/', { waitUntil: 'load' });
    expect(await faintElements(page)).toEqual([]);
    expect(motionRequests).toEqual([]);
  });
});

test.describe('full motion', () => {
  test('every reveal has finished after scrolling the page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await expect.poll(() => page.evaluate(() => window.__motionReady === true)).toBe(true);
    await scrollThroughPage(page);
    await expect.poll(() => faintElements(page), { timeout: 10_000 }).toEqual([]);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows all headings, project names and details', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    for (const heading of await page.locator('main h2').all()) await expect(heading).toBeVisible();

    const names = page.locator('.project h3');
    await expect(names).toHaveCount(FEATURED_COUNT + OTHER_COUNT);
    for (const name of await names.all()) await expect(name).toBeVisible();

    const details = page.locator('.details-panel p');
    await expect(details.first()).toBeVisible();
    await expect(details.last()).toBeVisible();
  });
});

test.describe('legacy and unknown routes', () => {
  test('the Flutter hash route lands on the home page', async ({ page, baseURL }) => {
    await page.goto('/#/home');
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('/home redirects to the home page', async ({ page, baseURL }) => {
    await page.goto('/home');
    await expect(page).toHaveURL(`${baseURL}/`);
  });

  test('an unknown path renders the 404 page', async ({ page, consoleGuard }) => {
    // The document itself answers 404, which Chrome logs as a failed resource.
    consoleGuard.allow(/status of 404/);
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Page not found');
  });
});
