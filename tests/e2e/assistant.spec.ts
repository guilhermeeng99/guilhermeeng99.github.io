import { readFileSync } from 'node:fs';
import type { Page, Route } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * Follows the published setting, so that turning the chat off can never block its own deploy: off,
 * only the missing button is checked.
 */
const settings = readFileSync(new URL('../../src/content/site.ts', import.meta.url), 'utf8');
const isOn = !/^\s*endpoint: null,/m.test(settings);

/** The browser itself logs these. Any other console error still fails the test. */
const FAILED_REQUEST = /Failed to load resource/;

/** The chunk with the conversation, downloaded on the first open. */
const CHAT_CODE = /\/chat\.[^/]*js/;

const button = (page: Page) => page.getByRole('button', { name: 'Ask the portfolio brain' });
const chat = (page: Page) => page.getByRole('dialog');
const field = (page: Page) => chat(page).getByRole('textbox');
const offlineMessage = (page: Page) => chat(page).locator('.msg-failure');

type Reply = (route: Route) => Promise<void> | void;
const json = (body: unknown, status = 200): Reply => {
  return (route) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
};
const online = json({ status: 'online' });
const preflight: Reply = (route) =>
  route.fulfill({
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });

/** Stands in for the service, so no test ever spends the real daily allowance. */
async function fakeService(page: Page, answer: Reply, status: Reply = online) {
  const asked: { messages: { role: string; content: string }[] }[] = [];
  await page.goto('/');
  const endpoint = await page.locator('#assistant').getAttribute('data-endpoint');
  await page.route(`${endpoint}**`, async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return preflight(route);
    if (request.method() === 'GET') return status(route);
    asked.push(request.postDataJSON());
    return answer(route);
  });
  return asked;
}

/** Holds the download of the conversation code, as a slow network would, until the returned call. */
async function holdChatCode(page: Page): Promise<() => void> {
  let deliver = (): void => {};
  const delivered = new Promise<void>((resolve) => {
    deliver = resolve;
  });
  await page.route(CHAT_CODE, async (route) => {
    await delivered;
    await route.continue();
  });
  return deliver;
}

async function ask(page: Page, question: string): Promise<void> {
  await field(page).fill(question);
  await field(page).press('Enter');
}

/** The chat may fail in any way it likes, as long as the rest of the site does not notice. */
async function expectSiteWorks(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect(chat(page)).toBeHidden();
  const theme = page.locator('html');
  await page.getByRole('button', { name: 'Toggle dark mode' }).first().click();
  await expect(theme).toHaveAttribute('data-theme', 'dark');
  await page.locator('#othersToggle').click();
  await expect(page.locator('#othersToggle')).toHaveAttribute('aria-expanded', 'true');
}

test('the button is on the page only when the chat is on', async ({ page }) => {
  await page.goto('/');
  await expect(button(page)).toHaveCount(isOn ? 1 : 0);
});

test.describe('chat', () => {
  test.skip(!isOn, 'The chat is off (site.assistant.endpoint is null)');

  test('downloads nothing and calls nobody before it is opened', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const site = new URL(page.url()).origin;
    expect(requests.filter((url) => !url.startsWith(site) && !url.startsWith('data:'))).toEqual([]);
    expect(requests.filter((url) => CHAT_CODE.test(url))).toEqual([]);
  });

  test('answers, keeps the conversation and links addresses without running HTML', async ({
    page,
  }) => {
    const answer = '<b>Rabit</b>: https://example.com/rabit/.';
    const asked = await fakeService(page, json({ answer }));
    await button(page).click();
    await expect(chat(page).locator('[data-status-label]')).toHaveText('Brain online');
    await ask(page, 'First?');
    const last = chat(page).locator('.msg-assistant').last();
    await expect(last).toContainText(answer);
    await expect(last.locator('b')).toHaveCount(0);
    await expect(last.getByRole('link')).toHaveAttribute('href', 'https://example.com/rabit/');
    for (const question of ['Second?', 'Third?', 'Fourth?']) {
      await ask(page, question);
      await expect(chat(page).locator('.msg-pending')).toHaveCount(0);
      await expect(chat(page).locator('.msg-user').last()).toContainText(question);
    }
    expect(asked.map(({ messages }) => messages.length)).toEqual([1, 3, 5, 5]);
    expect(asked[3]?.messages.map(({ role }) => role)).toEqual([
      'user',
      'assistant',
      'user',
      'assistant',
      'user',
    ]);
  });

  const failures: { name: string; answer: Reply }[] = [
    { name: 'is down', answer: (route) => route.abort('connectionrefused') },
    { name: 'spent its daily limit', answer: json({ error: 'daily_limit' }, 429) },
    { name: 'breaks', answer: json({ error: 'unavailable' }, 500) },
    { name: 'answers with a web page', answer: json('<!doctype html><p>Oops</p>') },
    { name: 'answers with nothing', answer: json({ answer: '  ' }) },
  ];
  for (const { name, answer } of failures) {
    test(`offers the email and leaves the site alone when the service ${name}`, async ({
      page,
      consoleGuard,
    }) => {
      consoleGuard.allow(FAILED_REQUEST);
      await fakeService(page, answer);
      await button(page).click();
      await ask(page, 'Anyone there?');
      await expect(offlineMessage(page)).toBeVisible();
      await expect(offlineMessage(page).getByRole('link')).toHaveAttribute('href', /^mailto:/);
      await expect(chat(page).locator('[data-status-label]')).toHaveText('Brain offline');
      await expect(field(page)).toBeEnabled();
      await expectSiteWorks(page);
    });
  }

  test('gives up on a slow service after 20 seconds', async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(() => {
      // The fake clock does not cover AbortSignal.timeout.
      AbortSignal.timeout = (ms) => {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), ms);
        return controller.signal;
      };
    });
    await fakeService(page, () => {});
    await button(page).click();
    await expect(chat(page).locator('[data-status-label]')).toHaveText('Brain online');
    await ask(page, 'Anyone there?');
    await page.clock.runFor(19_000);
    await expect(chat(page).locator('.msg-pending')).toBeVisible();
    await page.clock.runFor(1_500);
    await expect(offlineMessage(page)).toBeVisible();
  });

  test('recovers when the next question works', async ({ page, consoleGuard }) => {
    consoleGuard.allow(FAILED_REQUEST);
    let isBroken = true;
    const asked = await fakeService(page, (route) =>
      isBroken ? json({ error: 'unavailable' }, 503)(route) : json({ answer: 'Back.' })(route),
    );
    await button(page).click();
    await ask(page, 'First?');
    await expect(offlineMessage(page)).toBeVisible();
    isBroken = false;
    await ask(page, 'Second?');
    await expect(chat(page).locator('.msg-assistant').last()).toContainText('Back.');
    await expect(chat(page).locator('[data-status-label]')).toHaveText('Brain online');
    expect(asked[1]?.messages).toEqual([{ role: 'user', content: 'Second?' }]);
  });

  test('shows the email when its own code fails to download', async ({ page, consoleGuard }) => {
    consoleGuard.allow(FAILED_REQUEST);
    consoleGuard.allow(/dynamically imported module/);
    await page.route(CHAT_CODE, (route) => route.abort());
    await page.goto('/');
    await button(page).click();
    await ask(page, 'Anyone there?');
    await expect(offlineMessage(page)).toBeVisible();
    await expect(field(page)).toHaveValue('Anyone there?');
    await expectSiteWorks(page);
  });

  test('keeps a question sent before its own code arrives', async ({ page }) => {
    const asked = await fakeService(page, json({ answer: 'Hello.' }));
    const deliverCode = await holdChatCode(page);
    await button(page).click();
    await ask(page, 'Early?');
    expect(asked).toEqual([]);
    deliverCode();
    await expect(chat(page).locator('.msg-assistant').last()).toContainText('Hello.');
    await expect(field(page)).toHaveValue('');
    expect(asked.map(({ messages }) => messages)).toEqual([[{ role: 'user', content: 'Early?' }]]);
  });

  test('leaves alone a question still being written when its code arrives', async ({ page }) => {
    const asked = await fakeService(page, json({ answer: 'Hello.' }));
    const deliverCode = await holdChatCode(page);
    await button(page).click();
    await ask(page, 'Early?');
    await field(page).pressSequentially(' And al');
    deliverCode();
    await expect(chat(page).locator('[data-status-label]')).toHaveText('Brain online');
    await expect(field(page)).toHaveValue('Early? And al');
    expect(asked).toEqual([]);
  });

  test('works with the keyboard alone and gives the focus back', async ({ page }) => {
    await fakeService(page, json({ answer: 'Hello.' }));
    await button(page).focus();
    await page.keyboard.press('Enter');
    await expect(field(page)).toBeFocused();
    await page.keyboard.type('Hi?');
    await page.keyboard.press('Enter');
    await expect(chat(page).getByRole('log')).toContainText('Hello.');
    await page.keyboard.press('Escape');
    await expect(chat(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
  });

  test('the wheel over the window never scrolls the page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'No wheel on touch');
    await fakeService(page, json({ answer: 'Hello.' }));
    await button(page).click();
    await chat(page).getByRole('log').hover();
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('stays out of the 404 page and of a page without JavaScript', async ({ page, browser }) => {
    await page.goto('/404.html');
    await expect(page.locator('#assistantBtn')).toHaveCount(0);
    const context = await browser.newContext({ javaScriptEnabled: false });
    const plain = await context.newPage();
    await plain.goto(new URL('/', page.url()).href);
    await expect(plain.locator('#assistantBtn')).toBeHidden();
    await context.close();
  });
});
