import type { Page } from '@playwright/test';
import {
  expect,
  expectScrolledTo,
  faintElements,
  NAV_SECTIONS,
  SECTION_IDS,
  scrollThroughPage,
  test,
} from './fixtures';

const FEATURED_COUNT = 6;
const OTHER_COUNT = 12;

async function openOtherProjects(page: Page): Promise<void> {
  const toggle = page.locator('#othersToggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
}

test.describe('page structure', () => {
  test('has one h1 and every section in order', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    const ids = await page.locator('main > section').evaluateAll((all) => all.map((s) => s.id));
    expect(ids).toEqual([...SECTION_IDS]);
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
    // sameAs may only list the owner's own profiles, not generic pages about a vetting process.
    expect(person.sameAs).toContain('https://arc.dev/@guilhermepassos744364');
    expect(person.sameAs).not.toContain('https://www.andela.com/for-talent');
    expect(person.sameAs).not.toContain('https://www.bairesdev.com/top-1-percent/');
  });

  test('serves the résumé as a PDF', async ({ request }) => {
    const response = await request.get('/resume.pdf');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('downloads the résumé from the icon beside the title', async ({ page }) => {
    await page.goto('/');
    const icon = page.locator('#experience .stitle').getByRole('link', { name: 'Download Resume' });
    const [download] = await Promise.all([page.waitForEvent('download'), icon.click()]);
    expect(download.suggestedFilename()).toBe('resume.pdf');
  });
});

test.describe('social proof', () => {
  const card = (page: Page, name: string) =>
    page.locator('.project').filter({ has: page.locator('h3', { hasText: name }) });

  test('keeps the gold badge for awards and links articles apart', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.badge-award')).toHaveCount(3);
    await expect(page.locator('.pactions a[href*="linkedin.com/pulse"]')).toHaveCount(4);
    for (const name of ['Rabit', 'Financo', 'Capy', 'Harvest']) {
      await expect(card(page, name).locator('a[href*="linkedin.com/pulse"]')).toHaveCount(1);
    }
    await expect(card(page, 'Rabit').locator('.badge-award')).toHaveCount(1);
  });

  test('lists awards, quotes and articles with links that open apart', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#recognition h3 a')).toHaveCount(3);
    await expect(page.locator('#recognition .cred')).toHaveCount(5);
    await expect(page.locator('#recommendations figure')).toHaveCount(4);
    await expect(page.locator('#recommendations figcaption')).toHaveCount(4);
    await expect(page.locator('#articles h3 a')).toHaveCount(5);
    const links = page.locator('#recognition a, #recommendations a, #articles a');
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:/);
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('the whole award card and article row are clickable', async ({ page }) => {
    await page.goto('/');
    for (const selector of ['#recognition .award', '#articles .article']) {
      const box = page.locator(selector).first();
      await box.scrollIntoViewIfNeeded();
      const hit = await box.evaluate((el) => {
        const { left, bottom } = el.getBoundingClientRect();
        return document.elementFromPoint(left + 6, bottom - 6)?.closest('a')?.href ?? '';
      });
      expect(hit, selector).toMatch(/^https:/);
    }
  });
});

test.describe('navigation', () => {
  test('sections without a link keep the previous one active, even scrolling up', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The inline links are hidden below 768px.');
    await page.goto('/');
    const active = page.locator('.nav-link.is-active');
    const steps = [
      ['contact', null],
      ['articles', 'skills'],
      ['recommendations', 'experience'],
      ['recognition', 'projects'],
    ] as const;
    for (const [section, link] of steps) {
      await page.locator(`#${section}`).evaluate((el) => {
        const { top, height } = el.getBoundingClientRect();
        window.scrollTo({ top: scrollY + top + height / 2 - innerHeight / 2 });
      });
      if (link) await expect(active).toHaveAttribute('data-target', link);
      else await expect(active).toHaveCount(0);
    }
  });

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

    for (const text of await page.locator('.award, .quote, .article').all()) {
      await expect(text).toBeVisible();
    }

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

test.describe('magnetic buttons', () => {
  test('finish fading in when the pointer leaves mid-reveal', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The magnetic pull only runs with a fine pointer.');
    await page.goto('/');
    await page.waitForFunction(() => window.__motionReady === true);
    const button = page.locator('.resume-cta a');
    // Wait for the reveal to start, then cross the button before the 1s fade can end.
    await button.evaluate((el) => {
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight / 2 });
      return new Promise<void>((resolve) => {
        const poll = (): void => {
          if (Number(getComputedStyle(el).opacity) > 0.05) {
            el.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }));
            el.dispatchEvent(new PointerEvent('pointerleave'));
            resolve();
          } else requestAnimationFrame(poll);
        };
        poll();
      });
    });
    await expect(button).toHaveCSS('opacity', '1');
  });
});
