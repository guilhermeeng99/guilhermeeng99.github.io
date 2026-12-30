import type { Locator, Page } from '@playwright/test';
import { expect, test } from './fixtures';

// Playwright hides scrollbars by default. A browser option holds for a whole file.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** Every computed style of an element and what is inside it, to notice any change at all. */
function allStyles(target: Locator): Promise<string[]> {
  return target.evaluate((el) =>
    [el, ...el.querySelectorAll('*')].map((node) => {
      const style = getComputedStyle(node);
      return Array.from(style, (name) => `${name}:${style.getPropertyValue(name)}`).join(';');
    }),
  );
}

async function openHome(page: Page): Promise<{ label: Locator; cards: Locator }> {
  await page.goto('/');
  await page.waitForFunction(() => window.__motionReady);
  return { label: page.locator('.cursor-label'), cards: page.locator('.project') };
}

/** Center of the label, in window pixels. */
const labelX = (label: Locator): Promise<number> =>
  label.evaluate((el) => {
    const { left, width } = el.getBoundingClientRect();
    return left + width / 2;
  });

test.describe('with a mouse', () => {
  test.skip(({ isMobile }) => Boolean(isMobile), 'there is no mouse on a phone');

  test('the label follows it over a card, and the foot stays as it is', async ({ page }) => {
    const { label, cards } = await openHome(page);
    const card = cards.first();
    const foot = card.locator('.pview');
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveCSS('opacity', '1');
    await expect(label).toBeHidden();
    const before = await allStyles(foot);

    await card.hover({ force: true, position: { x: 120, y: 150 } });
    await expect(label).toBeVisible();
    await expect(label).toHaveText('View project');
    const first = await labelX(label);
    await card.hover({ force: true, position: { x: 320, y: 150 } });
    await expect.poll(async () => (await labelX(label)) - first).toBeGreaterThan(150);
    expect(await allStyles(foot)).toEqual(before);

    await page.mouse.move(2, 400);
    await expect(label).toBeHidden();
  });

  test('the label glides from one card to the next', async ({ page }) => {
    const { label, cards } = await openHome(page);
    await cards.first().scrollIntoViewIfNeeded();
    await expect(cards.nth(1)).toHaveCSS('opacity', '1');
    await cards.first().hover({ force: true, position: { x: 270, y: 150 } });
    await expect(label).toHaveCSS('opacity', '1');

    // Sent in one go: with a real mouse the size of a jump would depend on how fast the test runs.
    const step = await label.evaluate((el) => {
      const [from, to] = document.querySelectorAll('.project');
      if (!from || !to) throw new Error('two cards expected');
      const { left, width, top } = to.getBoundingClientRect();
      const start = el.getBoundingClientRect().left;
      const at = { clientX: left + width / 2, clientY: top + 150, pointerType: 'mouse' };
      from.dispatchEvent(new PointerEvent('pointerleave', at));
      to.dispatchEvent(new PointerEvent('pointerenter', at));
      return Math.abs(el.getBoundingClientRect().left - start);
    });
    expect(step).toBeLessThan(60);
  });

  test('the label waits for a card that has not appeared yet', async ({ page }) => {
    const { label, cards } = await openHome(page);
    const waiting = cards.nth(5);
    await expect(waiting).toHaveCSS('opacity', '0');
    await waiting.evaluate((el) => {
      const at = { clientX: 400, clientY: 400, pointerType: 'mouse' };
      el.dispatchEvent(new PointerEvent('pointermove', at));
    });
    await page.waitForTimeout(400);
    await expect(label).toBeHidden();
  });

  test('the label stays clear of a scrollbar that takes space', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 });
    const { label, cards } = await openHome(page);
    await page.addStyleTag({ content: '::-webkit-scrollbar { width: 15px; }' });
    const card = cards.nth(1);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveCSS('opacity', '1');
    const box = await card.boundingBox();
    await card.hover({ force: true, position: { x: (box?.width ?? 0) - 8, y: 150 } });
    await expect(label).toHaveCSS('opacity', '1');
    const room = () =>
      label.evaluate(
        (el) => document.documentElement.clientWidth - el.getBoundingClientRect().right,
      );
    expect(await page.evaluate(() => window.innerWidth - document.body.clientWidth)).toBe(15);
    await expect.poll(room).toBeGreaterThan(11);
  });
});

test('a tap never shows the label', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'needs a touch screen');
  const { label, cards } = await openHome(page);
  await cards.first().scrollIntoViewIfNeeded();
  await cards.first().hover({ force: true, position: { x: 120, y: 150 } });
  await page.waitForTimeout(400);
  await expect(label).toBeHidden();
});

for (const [name, use] of [
  ['reduced motion', { reducedMotion: 'reduce' }],
  ['no JavaScript', { javaScriptEnabled: false }],
] as const) {
  test.describe(`with ${name}`, () => {
    test.use(use);

    test('only the foot says that a card opens', async ({ page }) => {
      await page.goto('/');
      const card = page.locator('.project').first();
      await card.hover({ force: true, position: { x: 120, y: 150 } });
      await expect(card.locator('.pview')).toBeVisible();
      await expect(page.locator('.cursor-label')).toBeHidden();
    });
  });
}
