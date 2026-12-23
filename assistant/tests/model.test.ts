import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../src/env';
import { askModel, DailyLimitError, dropUnfinished, toPlainText } from '../src/model';

const question = [{ role: 'user', content: 'Hi?' }] as const;
const signal = new AbortController().signal;
const envWith = (run: Env['AI']['run']): Env => ({ AI: { run }, MODEL: 'some-model' }) as Env;
const replying = (content: unknown, finish_reason = 'stop') =>
  envWith(async () => ({ choices: [{ message: { content }, finish_reason }] }));

describe('askModel', () => {
  it('sends the instructions first, with reasoning off and a size limit', async () => {
    const run = vi.fn(async (_model: string, _input: object) => ({
      choices: [{ message: { content: ' Hello. ' } }],
    }));
    await expect(askModel(envWith(run), 'RULES', question, signal)).resolves.toBe('Hello.');
    expect(run.mock.calls[0]?.[0]).toBe('some-model');
    expect(run.mock.calls[0]?.[1]).toMatchObject({
      messages: [
        { role: 'system', content: 'RULES' },
        { role: 'user', content: expect.stringMatching(/^Hi\?\n\n\(.*same language/) },
      ],
      max_completion_tokens: 500,
      chat_template_kwargs: { enable_thinking: false },
    });
  });

  it('ends a cut answer at its last full sentence', async () => {
    const cut = 'He built Rabit. It reached 5M+ downloads. He also wor';
    const answer = await askModel(replying(cut, 'length'), '', question, signal);
    expect(answer).toBe('He built Rabit. It reached 5M+ downloads.');
  });

  it.each([undefined, null, {}, { choices: [] }, { choices: [{ message: { content: null } }] }])(
    'throws when there is no text (case %#)',
    async (result) => {
      await expect(
        askModel(
          envWith(async () => result),
          '',
          question,
          signal,
        ),
      ).rejects.toThrow();
    },
  );

  it('throws on an empty answer', async () => {
    await expect(askModel(replying('  '), '', question, signal)).rejects.toThrow('empty');
  });

  it.each([
    '3036: You have used up your daily free allocation of 10,000 neurons.',
    'AiError: 4006',
    'InferenceUpstreamError: error code: 3036',
  ])('recognizes a spent daily allowance: %s', async (message) => {
    const env = envWith(() => Promise.reject(new Error(message)));
    await expect(askModel(env, '', question, signal)).rejects.toBeInstanceOf(DailyLimitError);
  });

  it('tries once more after a momentary failure', async () => {
    const run = vi
      .fn<Env['AI']['run']>()
      .mockRejectedValueOnce(new Error('3040: Capacity temporarily exceeded'))
      .mockResolvedValue({ choices: [{ message: { content: 'Hello.' } }] });
    await expect(askModel(envWith(run), '', question, signal)).resolves.toBe('Hello.');
    expect(run).toHaveBeenCalledTimes(2);
  });

  it('does not try again once the time or the daily allowance is over', async () => {
    const late = vi.fn<Env['AI']['run']>(() => Promise.reject(new Error('aborted')));
    await expect(askModel(envWith(late), '', question, AbortSignal.abort())).rejects.toThrow();
    expect(late).toHaveBeenCalledTimes(1);
    const spent = vi.fn<Env['AI']['run']>(() => Promise.reject(new Error('3036: spent')));
    await expect(askModel(envWith(spent), '', question, signal)).rejects.toThrow();
    expect(spent).toHaveBeenCalledTimes(1);
  });

  it('does not mistake other failures for it', async () => {
    const env = envWith(() => Promise.reject(new Error('3040: Capacity temporarily exceeded')));
    await expect(askModel(env, '', question, signal)).rejects.not.toBeInstanceOf(DailyLimitError);
  });
});

describe('toPlainText', () => {
  it('removes Markdown and em dashes, keeping the words', () => {
    const text = '## Games\n* **Magic Sort** \u2014 1M+ downloads\n• `Rabit`';
    expect(toPlainText(text)).toBe('Games\n- Magic Sort, 1M+ downloads\n- Rabit');
  });
});

describe('toPlainText with em dashes', () => {
  it.each([
    ['Projects:\n\u2014 Rabit\n\u2014 Magic Sort', 'Projects:\n- Rabit\n- Magic Sort'],
    ['Feb 2018 \u2014 Present', 'Feb 2018 \u2013 Present'],
    ['5 \u2014 10 people', '5 \u2013 10 people'],
  ])('keeps the meaning of %j', (text, expected) => {
    expect(toPlainText(text)).toBe(expected);
  });
});

describe('dropUnfinished', () => {
  it.each([
    [
      'Projects:\n1. Magic Sort\n2. Rabit\n3. Financo, a perso',
      'Projects:\n1. Magic Sort\n2. Rabit',
    ],
    ['He knows Flutter. He used it often, e.g. in Rabit and Magic So', 'He knows Flutter.'],
    ['He built Rabit. It reached 5M+ downloads.', 'He built Rabit. It reached 5M+ downloads.'],
    ['no sentence at all', 'no sentence at all'],
  ])('turns %j into %j', (text, expected) => {
    expect(dropUnfinished(text)).toBe(expected);
  });
});
