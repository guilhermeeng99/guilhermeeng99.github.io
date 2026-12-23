import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from '../src/env';

const ORIGIN = 'https://site.example';
const KNOWLEDGE = 'assistant-knowledge v1\n# About\nGuilherme built Rabit.';
const text = (body: string, init: ResponseInit = {}) =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' }, ...init });

let site: ReturnType<typeof vi.fn<typeof fetch>>;
let run: ReturnType<typeof vi.fn<Env['AI']['run']>>;
let isAllowed: boolean;
let service: { fetch(request: Request, env: Env): Promise<Response> };

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2026-12-22T15:00:00Z'), toFake: ['Date'] });
  // A fresh copy each time: the service remembers the text and the spent allowance in memory.
  vi.resetModules();
  service = (await import('../src/index')).default;
  site = vi.fn<typeof fetch>(async () => text(KNOWLEDGE));
  run = vi.fn<Env['AI']['run']>(async () => ({
    choices: [{ message: { content: 'He built Rabit.' } }],
  }));
  isAllowed = true;
  vi.stubGlobal('fetch', site);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function call(init: RequestInit = {}, origin: string | null = ORIGIN) {
  const headers = new Headers(init.headers);
  if (origin) headers.set('Origin', origin);
  const env: Env = {
    AI: { run },
    RATE_LIMITER: { limit: async () => ({ success: isAllowed }) },
    MODEL: 'some-model',
    KNOWLEDGE_URL: 'https://site.example/knowledge.txt',
    ALLOWED_ORIGINS: `${ORIGIN},https://other.example`,
  };
  const response = await service.fetch(
    new Request('https://service.example', { ...init, headers }),
    env,
  );
  return {
    response,
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

const ask = (content = 'What did he build?', origin?: string | null) =>
  call({ method: 'POST', body: JSON.stringify({ messages: [{ role: 'user', content }] }) }, origin);

describe('a question', () => {
  it('is answered from the text of the site', async () => {
    const { status, body, response } = await ask();
    expect([status, body]).toEqual([200, { answer: 'He built Rabit.' }]);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect(JSON.stringify(run.mock.calls[0]?.[1])).toContain('Guilherme built Rabit.');
  });

  it.each([null, 'https://evil.example', 'https://site.example.evil.example'])(
    'is refused from the origin %s',
    async (origin) => {
      const { status, response } = await ask('Hi?', origin);
      expect(status).toBe(403);
      expect(response.headers.has('Access-Control-Allow-Origin')).toBe(false);
      expect(run).not.toHaveBeenCalled();
    },
  );

  it('is refused when it is malformed or too big', async () => {
    expect((await call({ method: 'POST', body: 'hi' })).status).toBe(400);
    expect((await call({ method: 'POST', body: 'a'.repeat(30_000) })).status).toBe(400);
    expect(run).not.toHaveBeenCalled();
  });

  it('is refused when the visitor asks too fast', async () => {
    isAllowed = false;
    expect(await ask()).toMatchObject({ status: 429, body: { error: 'rate_limited' } });
    expect(run).not.toHaveBeenCalled();
  });

  it('fails without details when the model does', async () => {
    run.mockRejectedValue(new Error('secret internals'));
    expect(await ask()).toMatchObject({ status: 503, body: { error: 'unavailable' } });
  });
});

describe('the text of the site', () => {
  it.each([
    { name: 'missing', response: () => text('Not found', { status: 404 }) },
    {
      name: 'an HTML page',
      response: () => new Response(KNOWLEDGE, { headers: { 'Content-Type': 'text/html' } }),
    },
    { name: 'something else', response: () => text('Welcome to nginx') },
    {
      name: 'unreachable',
      response: () => {
        throw new TypeError('network');
      },
    },
  ])('never reaches the model when it is $name', async ({ response }) => {
    site.mockImplementation(async () => response());
    expect(await ask()).toMatchObject({ status: 503, body: { error: 'unavailable' } });
    expect(await call()).toMatchObject({ status: 503 });
    expect(run).not.toHaveBeenCalled();
  });

  it('is read again after 10 minutes, and the last good copy survives a failure', async () => {
    await ask();
    await ask();
    expect(site).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date('2026-12-22T15:11:00Z'));
    site.mockImplementation(async () => text('broken', { status: 500 }));
    expect((await ask()).status).toBe(200);
    // The failure is remembered for a minute, so visitors do not wait for it on every question.
    expect((await ask()).status).toBe(200);
    expect(site).toHaveBeenCalledTimes(2);
    vi.setSystemTime(new Date('2026-12-22T15:12:30Z'));
    await ask();
    expect(site).toHaveBeenCalledTimes(3);
  });
});

describe('the daily allowance', () => {
  it('marks the service offline and checks again after 10 minutes', async () => {
    run.mockRejectedValueOnce(new Error('4006: you have used up your daily free allocation'));
    expect(await ask()).toMatchObject({ status: 429, body: { error: 'daily_limit' } });
    expect(await call()).toMatchObject({ status: 429, body: { error: 'daily_limit' } });
    expect((await ask()).status).toBe(429);
    expect(run).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date('2026-12-22T15:10:01Z'));
    expect((await call()).status).toBe(200);
    expect((await ask()).status).toBe(200);
  });
});

describe('other requests', () => {
  it('tell the status without calling the model', async () => {
    expect(await call()).toMatchObject({ status: 200, body: { status: 'online' } });
    expect(run).not.toHaveBeenCalled();
  });

  it('answer the browser preflight', async () => {
    const { status, response } = await call({ method: 'OPTIONS' });
    expect(status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type');
  });

  it('are refused with any other method', async () => {
    expect((await call({ method: 'DELETE' })).status).toBe(405);
  });
});
