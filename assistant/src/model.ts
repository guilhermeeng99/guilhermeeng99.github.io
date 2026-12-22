import type { Env } from './env';
import type { Message } from './request';

const MAX_TOKENS = 500;
/** Answers usually take 1 to 5 seconds. Past this, a second try is likelier to arrive in time. */
const FIRST_TRY_MS = 8000;

/** The day's free allowance is spent. It comes back at midnight UTC. */
export class DailyLimitError extends Error {}

/** Workers AI documents this case as code 3036 and does not say how the thrown error carries it. */
function isDailyLimit(error: unknown): boolean {
  return /\b3036\b|daily free allocation/i.test(String(error));
}

/** The chat shows plain text, so leftovers of Markdown would appear as symbols. */
export function toPlainText(text: string): string {
  return (
    text
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^(\s*)[*•]\s+/gm, '$1- ')
      .replace(/`([^`\n]+)`/g, '$1')
      // Em dashes: a list marker, a range, or a pause in the sentence.
      .replace(/^[ \t]*\u2014[ \t]*/gm, '- ')
      .replace(/(\d)[ \t]*\u2014[ \t]*(?=\d|Present)/g, '$1 \u2013 ')
      .replace(/[ \t]*\u2014[ \t]*/g, ', ')
      .trim()
  );
}

/** Where a sentence or line ends, but not the dot of "3." in a list or of "e.g.". */
const ENDINGS = /(?<!^[ \t]*\d+)(?<!\b(?:e\.g|i\.e|ex))[.!?](?=\s|$)|\n/gm;

/** Drops the sentence left unfinished when the answer reached the size limit. */
export function dropUnfinished(text: string): string {
  const last = Array.from(text.matchAll(ENDINGS)).at(-1);
  return last ? text.slice(0, last.index + 1).trim() : text;
}

interface Completion {
  choices?: { message?: { content?: unknown }; finish_reason?: unknown }[];
}

/**
 * Beside the question because that is where the model follows it: among the instructions, which are
 * in English, it kept refusing Portuguese questions in English.
 */
const LANGUAGE_REMINDER = '\n\n(Write the answer in the same language as this question.)';

function withReminder(messages: readonly Message[]): Message[] {
  return messages.map((message, i) =>
    i === messages.length - 1
      ? { ...message, content: message.content + LANGUAGE_REMINDER }
      : message,
  );
}

async function askOnce(
  env: Env,
  prompt: string,
  messages: readonly Message[],
  signal: AbortSignal,
): Promise<string> {
  let result: Completion;
  try {
    result = (await env.AI.run(
      env.MODEL,
      {
        messages: [{ role: 'system', content: prompt }, ...withReminder(messages)],
        max_completion_tokens: MAX_TOKENS,
        temperature: 0.2,
        // Both candidate models reason first by default, which would use up the answer's tokens.
        chat_template_kwargs: { enable_thinking: false },
      },
      { signal },
    )) as Completion;
  } catch (error) {
    throw isDailyLimit(error) ? new DailyLimitError() : error;
  }
  const choice = result?.choices?.[0];
  const content = choice?.message?.content;
  if (typeof content !== 'string') throw new Error('The model returned no text');
  const text = toPlainText(content);
  const answer = choice?.finish_reason === 'length' ? dropUnfinished(text) : text;
  if (!answer) throw new Error('The model returned an empty answer');
  return answer;
}

/**
 * The model's answer as plain text. A slow or failed first try gets one more, because most failures
 * of the platform are momentary. Throws when there is still no answer worth showing.
 */
export async function askModel(
  env: Env,
  prompt: string,
  messages: readonly Message[],
  deadline: AbortSignal,
): Promise<string> {
  try {
    const signal = AbortSignal.any([deadline, AbortSignal.timeout(FIRST_TRY_MS)]);
    return await askOnce(env, prompt, messages, signal);
  } catch (error) {
    if (error instanceof DailyLimitError || deadline.aborted) throw error;
    return askOnce(env, prompt, messages, deadline);
  }
}
