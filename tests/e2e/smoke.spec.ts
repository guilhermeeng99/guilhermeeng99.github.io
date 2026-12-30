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

const card = (page: Page, name: string) =>
  page.locator('.project').filter({ has: page.locator('h3', { hasText: name }) });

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

test('the smallest phones never scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/recognition/', '/projects/movement-challenge/']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    // Measured on the page itself: the browser stretches the window of a phone to fit the excess.
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - 320);
    expect(excess, path).toBe(0);
  }
});

test('contact addresses stay on one line at every width', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 768, 820, 899, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const lines = await page.locator('.ccard-value').evaluateAll((all) =>
      all.map((el) => {
        const text = document.createRange();
        text.selectNodeContents(el);
        return text.getClientRects().length;
      }),
    );
    expect(lines, `${width}px`).toEqual([1, 1, 1]);
  }
});

test.describe('social proof', () => {
  test('keeps the gold badge for awards only', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.badge-award')).toHaveCount(3);
    await expect(card(page, 'Rabit').locator('.badge-award')).toHaveCount(1);
  });

  test('lists awards, quotes and articles with links that open apart', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#recognition h3 a')).toHaveCount(3);
    await expect(page.locator('#recognition .award img')).toHaveCount(3);
    await expect(page.locator('#about .cred')).toHaveCount(5);
    await expect(page.locator('#recommendations figure')).toHaveCount(4);
    await expect(page.locator('#recommendations .quote-photo')).toHaveCount(4);
    await expect(
      page.locator('#recommendations figcaption a[href*="linkedin.com/in/"]'),
    ).toHaveCount(4);
    await expect(page.locator('#articles h3 a')).toHaveCount(5);
    await expect(page.locator('#articles .article img')).toHaveCount(5);
    const links = page.locator('#about .cred, #recommendations a, #articles a');
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:/);
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('the whole award card and article card are clickable', async ({ page }) => {
    await page.goto('/');
    for (const selector of ['#recognition .award', '#articles .article']) {
      const box = page.locator(selector).first();
      await box.scrollIntoViewIfNeeded();
      const hit = await box.evaluate((el) => {
        const { left, bottom } = el.getBoundingClientRect();
        return document.elementFromPoint(left + 6, bottom - 6)?.closest('a')?.href ?? '';
      });
      expect(hit, selector).toMatch(/^https?:/);
    }
  });

  test('awards and articles hold the space of images that have not loaded', async ({ page }) => {
    // Never answered: the page must not jump under someone scrolling when they do arrive.
    await page.route(/\.(avif|webp)$/, () => {});
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const images = page.locator('#recognition .award img, #articles .article img');
    await expect(images).toHaveCount(8);
    for (const image of await images.all()) {
      expect(await image.evaluate((img) => img.clientHeight)).toBeGreaterThan(100);
    }
  });

  test('article covers share one shape, whatever the shape of the file', async ({ page }) => {
    await page.goto('/');
    const covers = page.locator('#articles .framed-image');
    await expect(covers).toHaveCount(5);
    const sizes = await covers.evaluateAll((frames) =>
      frames.map(({ clientWidth, clientHeight }) => `${clientWidth}x${clientHeight}`),
    );
    expect(new Set(sizes).size, sizes.join(' ')).toBe(1);
  });
});

test.describe('recognition page', () => {
  test('opens from the button and from each award, at its own entry', async ({ page }) => {
    await page.goto('/');
    await page.locator('#recognition .awards-cta a').click();
    await expect(page).toHaveURL(/\/recognition\/$/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.detail')).toHaveCount(3);
    await expect(page.locator('.cred')).toHaveCount(5);

    await page.goto('/');
    await page.locator('#recognition h3 a').last().click();
    await expect(page).toHaveURL(/\/recognition\/#rabit$/);
    await expect(page.locator('#rabit h2')).toBeInViewport();
  });

  test('award images show whole, with no gap in their frame', async ({ page }) => {
    await page.goto('/recognition/');
    const frames = page.locator('.framed-image');
    await expect(frames).toHaveCount(3);
    for (const frame of await frames.all()) {
      await frame.scrollIntoViewIfNeeded();
      const off = await frame.evaluate((el) => {
        const img = el.querySelector('img');
        if (!img) return null;
        const declared = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
        return {
          gap: Math.round(el.clientHeight - img.clientHeight),
          crop: Math.abs(Math.round((img.clientWidth / img.clientHeight - declared) * 20)),
        };
      });
      expect(off).toEqual({ gap: 0, crop: 0 });
    }
  });

  test('links every award to its official announcement', async ({ page }) => {
    await page.goto('/recognition/');
    const links = page.locator('.detail-actions a');
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\/(blog\.google|android-developers)/);
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  test('nav links and logo lead back to the home page', async ({ page, isMobile }) => {
    for (const id of ['about', 'skills'] as const) {
      await page.goto('/recognition/');
      if (isMobile) await page.locator('#menuBtn').click();
      await page.locator(`${isMobile ? '#mobileMenu' : '#nav'} [data-target="${id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(page.locator('#mobileMenu')).not.toHaveClass(/is-open/);
      await expect(page.locator(`#${id}-title`)).toBeInViewport();
    }
    await page.goto('/recognition/');
    await page.locator('#nav .logo').click();
    await expect(page.locator('.hero-name')).toBeVisible();
  });

  test('never loads the motion layer or hides content', async ({ page }) => {
    const chunks: string[] = [];
    page.on('request', (request) => {
      if (/motion|gsap/i.test(request.url())) chunks.push(request.url());
    });
    await page.goto('/recognition/');
    await expect(page.locator('html')).not.toHaveClass(/motion/);
    expect(await faintElements(page)).toEqual([]);
    expect(chunks).toEqual([]);
  });
});

test.describe('project pages', () => {
  /** Read from the cards: the content modules import images, which Playwright cannot load. */
  async function cardPaths(page: Page): Promise<string[]> {
    await page.goto('/');
    const links = page.locator('.project a');
    return links.evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''));
  }

  test('every card is a single link to its own page', async ({ page }) => {
    const paths = await cardPaths(page);
    expect(paths).toHaveLength(FEATURED_COUNT + OTHER_COUNT);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) expect(path).toMatch(/^\/projects\/[a-z-]+\/$/);
    await expect(page.locator('.project button')).toHaveCount(0);
  });

  test('every card shows that it opens, and its foot opens it too', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.project .pview')).toHaveCount(FEATURED_COUNT + OTHER_COUNT);
    const rabit = card(page, 'Rabit');
    // The sign is for the eye: the link keeps the project's name as its own.
    await expect(rabit.getByRole('link')).toHaveAccessibleName('Rabit');
    const foot = rabit.locator('.pview');
    await foot.scrollIntoViewIfNeeded();
    await expect(foot).toBeInViewport();
    // Forced: the link covers the foot on purpose, which Playwright reports as an obstruction.
    await foot.click({ force: true });
    await expect(page).toHaveURL(/\/projects\/rabit\/$/);
  });

  test('cards are read in the order they are seen', async ({ page }) => {
    await page.goto('/');
    const spots = await page.locator('#projects > .wrap > .pgrid .project').evaluateAll((all) =>
      all.map((el) => {
        const { offsetTop, offsetLeft } = el as HTMLElement;
        return offsetTop * 10_000 + offsetLeft;
      }),
    );
    expect(spots).toEqual([...spots].sort((a, b) => a - b));
  });

  test('any part of the card opens the page', async ({ page }) => {
    await page.goto('/');
    const rabit = card(page, 'Rabit');
    await rabit.scrollIntoViewIfNeeded();
    for (const part of ['.media', '.badge-award', '.pdesc', '.chips']) {
      const hit = await rabit.locator(part).evaluate((el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const { left, top, width, height } = el.getBoundingClientRect();
        const target = document.elementFromPoint(left + width / 2, top + height / 2);
        return target?.closest('a')?.getAttribute('href');
      });
      expect(hit, part).toBe('/projects/rabit/');
    }
    // Forced: the link covers the text on purpose, which Playwright reports as an obstruction.
    await rabit.locator('.pdesc').click({ force: true });
    await expect(page).toHaveURL(/\/projects\/rabit\/$/);
    await expect(page.locator('h1')).toHaveText('Rabit');
  });

  test('exist for every project and are in the sitemap', async ({ page, request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    for (const path of await cardPaths(page)) {
      expect((await request.get(path)).status(), path).toBe(200);
      expect(sitemap).toContain(`${path}</loc>`);
    }
  });

  test('gather the stores, the award and the article', async ({ page }) => {
    await page.goto('/projects/rabit/');
    const main = page.locator('main');
    for (const host of ['play.google.com', 'apps.apple.com', 'linkedin.com/pulse']) {
      const link = main.locator(`a[href*="${host}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('target', '_blank');
    }
    await main.locator('a[href="/recognition/#rabit"]').click();
    await expect(page.locator('#rabit h2')).toBeInViewport();
  });

  test('lead back to the projects', async ({ page }) => {
    await page.goto('/projects/mia/');
    await page.locator('.back').click();
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.locator('#projects-title')).toBeInViewport();
  });

  test('step through every project with the arrows and come back around', async ({ page }) => {
    const paths = await cardPaths(page);
    await page.goto('/projects/magic-sort/');
    const visited: string[] = [];
    for (let i = 0; i < paths.length; i += 1) {
      visited.push(new URL(page.url()).pathname);
      const from = page.url();
      await page.locator('.pager [rel="next"]').click();
      await expect(page).not.toHaveURL(from);
    }
    expect([...visited].sort()).toEqual([...paths].sort());
    await expect(page).toHaveURL(/\/projects\/magic-sort\/$/);
    await page.locator('.pager [rel="prev"]').click();
    await expect(page).toHaveURL(new RegExp(`${visited.at(-1)}$`));
  });

  test('offer every other project in the strip, starting with the next', async ({ page }) => {
    const paths = await cardPaths(page);
    await page.goto('/projects/rabit/');
    const links = page.locator('.strip a');
    const hrefs = await links.evaluateAll((all) => all.map((a) => a.getAttribute('href') ?? ''));
    expect([...hrefs, '/projects/rabit/'].sort()).toEqual([...paths].sort());
    expect(hrefs[0]).toBe('/projects/financo/');
    await links.last().scrollIntoViewIfNeeded();
    await links.last().click();
    await expect(page).toHaveURL(/\/projects\/magic-sort\/$/);
  });

  test('the strip arrows move it and stop at both ends', async ({ page, isMobile }) => {
    await page.goto('/projects/rabit/');
    const back = page.locator('[data-strip-step="-1"]');
    const forward = page.locator('[data-strip-step="1"]');
    if (isMobile) {
      await expect(forward).toBeHidden();
      return;
    }
    await expect(back).toHaveAttribute('aria-disabled', 'true');
    await expect(forward).toHaveAttribute('aria-disabled', 'false');
    await forward.click();
    await expect(back).toHaveAttribute('aria-disabled', 'false');
    await page.locator('.strip').evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
    await expect(forward).toHaveAttribute('aria-disabled', 'true');
  });

  test('return to the same card, with "Other Projects" still open', async ({ page }) => {
    await page.goto('/');
    await openOtherProjects(page);
    // The opening tween holds an inline height; a click before it ends would save a scroll position
    // that only exists mid-animation.
    await expect(page.locator('#others')).not.toHaveAttribute('style', /height/);
    const toolzy = card(page, 'Toolzy');
    await toolzy.scrollIntoViewIfNeeded();
    await toolzy.locator('h3 a').click();
    await expect(page.locator('h1')).toHaveText('Toolzy');
    await page.goBack();
    await expect(page.locator('#othersToggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(toolzy).toBeInViewport();

    await page.goto('/projects/toolzy/');
    await page.locator('.back').click();
    await expect(page.locator('#others')).not.toHaveAttribute('inert', '');
    await expect(page.locator('#projects-title')).toBeInViewport();
  });

  test('never hide content or scroll sideways', async ({ page }) => {
    for (const path of await cardPaths(page)) {
      await page.goto(path);
      expect(await faintElements(page), path).toEqual([]);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, path).toBe(0);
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

  test('a jump clicked before the motion layer starts still arrives', async ({ page }) => {
    // Hold the motion chunk until the click, so it always starts in the middle of the scroll.
    const { promise: clicked, resolve: release } = Promise.withResolvers<void>();
    await page.route(/\/motion\.[^/]*\.js$/, async (route) => {
      await clicked;
      await route.continue();
    });
    await page.goto('/');
    await page.locator('.hero a[data-target="contact"]').first().dispatchEvent('click');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    release();
    await expectScrolledTo(page, 'contact');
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

test('the wheel scrolls every page the native way', async ({ page }) => {
  for (const path of ['/', '/recognition/', '/projects/rabit/']) {
    await page.goto(path);
    if (path === '/') await page.waitForFunction(() => window.__motionReady);
    // A script that takes over the scroll has to cancel the wheel first.
    const isNative = await page.evaluate(() =>
      document.body.dispatchEvent(
        new WheelEvent('wheel', { deltaY: 400, bubbles: true, cancelable: true }),
      ),
    );
    expect(isNative, path).toBe(true);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows all headings and project names', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    for (const heading of await page.locator('main h2').all()) await expect(heading).toBeVisible();

    for (const text of await page.locator('.award, .quote, .article').all()) {
      await expect(text).toBeVisible();
    }

    const names = page.locator('.project h3');
    await expect(names).toHaveCount(FEATURED_COUNT + OTHER_COUNT);
    for (const name of await names.all()) await expect(name).toBeVisible();
  });

  test('tells a project in full on its page', async ({ page }) => {
    await page.goto('/projects/magic-sort/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.points li')).toHaveCount(4);
    for (const item of await page.locator('.points li, .links a, .proof, .strip a').all()) {
      await expect(item).toBeVisible();
    }
    // The arrows need the script; the strip still scrolls on its own.
    await expect(page.locator('.arrows')).toBeHidden();
  });

  test('tells every award on the recognition page', async ({ page }) => {
    await page.goto('/recognition/');
    await expect(page.locator('h1')).toBeVisible();
    for (const [selector, count] of [
      ['.detail', 3],
      ['.detail-actions a', 3],
      ['.cred', 5],
    ] as const) {
      const items = page.locator(selector);
      await expect(items).toHaveCount(count);
      for (const item of await items.all()) await expect(item).toBeVisible();
    }
    await expect(page.locator('#nav [data-target="about"]')).toHaveAttribute('href', '/#about');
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
