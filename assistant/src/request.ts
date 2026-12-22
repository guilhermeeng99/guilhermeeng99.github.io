export interface Message {
  readonly role: 'user' | 'assistant';
  readonly content: string;
}

/** Same limit as the text field in src/components/sections/Assistant.astro. */
export const MAX_QUESTION = 500;
/** The page sends the last 5: three questions and the two answers between them. */
export const MAX_MESSAGES = 5;
const MAX_ANSWER = 4000;
export const MAX_BODY = 20_000;

/** The body as text, or null as soon as it passes the limit, so a huge one never fills memory. */
export async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return '';
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return text;
}

function readMessage(value: unknown, index: number): Message | null {
  if (typeof value !== 'object' || value === null) return null;
  const { role, content } = value as Record<string, unknown>;
  // Questions and answers take turns, starting with a question. "system" is never accepted: the
  // instructions are added by the service alone.
  const expected = index % 2 === 0 ? 'user' : 'assistant';
  if (role !== expected || typeof content !== 'string') return null;
  const text = content.trim();
  const limit = expected === 'user' ? MAX_QUESTION : MAX_ANSWER;
  return text && text.length <= limit ? { role: expected, content: text } : null;
}

/** The conversation in a request body, or null when anything about it is off. */
export function readMessages(body: string): Message[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  const list = (parsed as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || list.length > MAX_MESSAGES || list.length % 2 === 0) return null;
  const messages = list.map(readMessage);
  return messages.every((message) => message !== null) ? messages : null;
}
