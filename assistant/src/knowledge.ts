/** First line of the text, same as KNOWLEDGE_MARKER in the site's src/lib/assistant-knowledge.ts. */
const MARKER = 'assistant-knowledge v1\n';
const FRESH_MS = 10 * 60 * 1000;
/** After a failed refresh, how long the old copy serves before trying again. */
const RETRY_MS = 60 * 1000;
const TIMEOUT_MS = 5000;

let copy: { url: string; text: string; loadedAt: number } | null = null;

async function download(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = response.headers.get('content-type') ?? '';
    if (response.status !== 200 || !type.startsWith('text/plain')) return null;
    const text = await response.text();
    return text.startsWith(MARKER) ? text.slice(MARKER.length) : null;
  } catch {
    return null;
  }
}

/**
 * What the site says about the owner, or null when it cannot be trusted. Kept in memory for 10
 * minutes; if the site fails after that, the last good copy still serves.
 */
export async function loadKnowledge(url: string, now = Date.now()): Promise<string | null> {
  const last = copy?.url === url ? copy : null;
  if (last && now - last.loadedAt < FRESH_MS) return last.text;
  const text = await download(url);
  if (!text) {
    if (last) last.loadedAt = now - FRESH_MS + RETRY_MS;
    return last?.text ?? null;
  }
  copy = { url, text, loadedAt: now };
  return text;
}
