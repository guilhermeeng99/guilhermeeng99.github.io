import { describe, expect, it } from 'vitest';
import { readAnswer } from '~/lib/assistant-reply';

describe('readAnswer', () => {
  it('returns the trimmed answer', () => {
    expect(readAnswer({ answer: '  He built Rabit.\n' })).toBe('He built Rabit.');
  });

  it.each([
    { name: 'an error reply', body: { error: 'limit' } },
    { name: 'an empty answer', body: { answer: '   ' } },
    { name: 'a non-text answer', body: { answer: { text: 'hi' } } },
    { name: 'plain text', body: 'He built Rabit.' },
    { name: 'null', body: null },
    { name: 'nothing', body: undefined },
  ])('returns null for $name', ({ body }) => {
    expect(readAnswer(body)).toBeNull();
  });
});
