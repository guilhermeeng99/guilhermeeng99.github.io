import type { Env } from './env';
import { loadKnowledge } from './knowledge';
import { askModel, DailyLimitError } from './model';
import { buildPrompt } from './prompt';
import { readBody, readMessages } from './request';

type Failure =
  | 'forbidden'
  | 'method_not_allowed'
  | 'bad_request'
  | 'rate_limited'
  | 'daily_limit'
  | 'unavailable';

const STATUS: Readonly<Record<Failure, number>> = {
  forbidden: 403,
  method_not_allowed: 405,
  bad_request: 400,
  rate_limited: 429,
  daily_limit: 429,
  unavailable: 503,
};
/**
 * How long to believe the allowance is still spent. Cloudflare documents a reset at midnight UTC,
 * but in practice it came back at another time, so the service keeps checking.
 */
const RECHECK_MS = 600_000;
/** For the whole question. The page gives up after 20 seconds, so stop a little before it. */
const DEADLINE_MS = 18_000;

/** Known by this instance only: until then, asking the model would just fail again. */
let spentUntil = 0;

function reply(body: object, status: number, origin?: string): Response {
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' });
  if (origin) headers.set('Access-Control-Allow-Origin', origin);
  return Response.json(body, { status, headers });
}

const fail = (error: Failure, origin?: string): Response => reply({ error }, STATUS[error], origin);

function preflight(origin: string): Response {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  });
}

/** Whether a question would be answered, checked without calling the model. */
async function status(env: Env, origin: string): Promise<Response> {
  if (Date.now() < spentUntil) return fail('daily_limit', origin);
  const knowledge = await loadKnowledge(env.KNOWLEDGE_URL);
  return knowledge ? reply({ status: 'online' }, 200, origin) : fail('unavailable', origin);
}

async function answer(request: Request, env: Env, origin: string): Promise<Response> {
  const deadline = AbortSignal.timeout(DEADLINE_MS);
  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const { success } = await env.RATE_LIMITER.limit({ key: visitor });
  if (!success) return fail('rate_limited', origin);
  const body = await readBody(request);
  const messages = body === null ? null : readMessages(body);
  if (!messages) return fail('bad_request', origin);
  if (Date.now() < spentUntil) return fail('daily_limit', origin);
  // Without the site's text the model could only invent, so it is never called.
  const knowledge = await loadKnowledge(env.KNOWLEDGE_URL);
  if (!knowledge) return fail('unavailable', origin);
  const text = await askModel(env, buildPrompt(knowledge), messages, deadline);
  return reply({ answer: text }, 200, origin);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    if (!env.ALLOWED_ORIGINS.split(',').includes(origin)) return fail('forbidden');
    try {
      if (request.method === 'OPTIONS') return preflight(origin);
      if (request.method === 'GET') return await status(env, origin);
      if (request.method === 'POST') return await answer(request, env, origin);
      return fail('method_not_allowed', origin);
    } catch (error) {
      if (!(error instanceof DailyLimitError)) {
        // Only seen live with `wrangler tail`; logs are not stored. Never log the question.
        console.error(String(error));
        return fail('unavailable', origin);
      }
      spentUntil = Date.now() + RECHECK_MS;
      return fail('daily_limit', origin);
    }
  },
};
