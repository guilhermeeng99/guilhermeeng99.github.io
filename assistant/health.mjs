/**
 * Asks the published service one question, exactly as the published site would. Exits with an error
 * when there is no answer, so that the scheduled workflow fails and GitHub emails the owner.
 */
const SITE = process.env.SITE ?? 'https://guilhermeeng99.github.io';
const TRIES = 3;
const WAIT_MS = 30_000;
// workers.dev may refuse clients that do not identify themselves.
const USER_AGENT = 'portfolio-assistant-health';

async function check(endpoint) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Origin: SITE, 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Which projects won awards?' }] }),
      signal: AbortSignal.timeout(25_000),
    });
    const { answer, error } = await response.json();
    if (error === 'daily_limit') return { ok: true, detail: 'the daily allowance is spent' };
    return { ok: response.ok && Boolean(answer?.trim()), detail: answer ?? error };
  } catch (error) {
    return { ok: false, detail: String(error) };
  }
}

const home = await fetch(SITE, { headers: { 'User-Agent': USER_AGENT } });
if (!home.ok) throw new Error(`The site answered ${home.status}`);
const endpoint = (await home.text()).match(/data-endpoint="([^"]+)"/)?.[1];
if (!endpoint) {
  console.log('The chat is off, nothing to check.');
  process.exit(0);
}

for (let attempt = 1; attempt <= TRIES; attempt += 1) {
  const { ok, detail } = await check(endpoint);
  console.log(`Try ${attempt}: ${ok ? 'ok' : 'failed'}, ${detail}`);
  if (ok) process.exit(0);
  if (attempt < TRIES) await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
}
process.exit(1);
