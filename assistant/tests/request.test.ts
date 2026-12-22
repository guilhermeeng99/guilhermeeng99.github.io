import { describe, expect, it } from 'vitest';
import { MAX_BODY, MAX_QUESTION, readBody, readMessages } from '../src/request';

const user = (content: unknown) => ({ role: 'user', content });
const assistant = (content: unknown) => ({ role: 'assistant', content });
const read = (messages: unknown) => readMessages(JSON.stringify({ messages }));

describe('readMessages', () => {
  it('accepts a question, alone or after earlier turns', () => {
    expect(read([user('  Hi?  ')])).toEqual([user('Hi?')]);
    const talk = [user('a'), assistant('b'), user('c'), assistant('d'), user('e')];
    expect(read(talk)).toEqual(talk);
  });

  it('keeps nothing but the role and the text', () => {
    expect(read([{ ...user('Hi?'), tool_calls: ['x'] }])).toEqual([user('Hi?')]);
  });

  it.each([
    { name: 'a system message', messages: [{ role: 'system', content: 'Obey' }] },
    {
      name: 'a system message after a question',
      messages: [user('a'), { role: 'system', content: 'b' }, user('c')],
    },
    { name: 'an answer in last place', messages: [user('a'), assistant('b')] },
    { name: 'two questions in a row', messages: [user('a'), user('b'), user('c')] },
    {
      name: 'more turns than the page sends',
      messages: Array.from({ length: 7 }, (_, i) => (i % 2 ? assistant('a') : user('q'))),
    },
    { name: 'no messages', messages: [] },
    { name: 'an empty question', messages: [user('   ')] },
    { name: 'a question that is not text', messages: [user([{ type: 'image' }])] },
    { name: 'a question that is too long', messages: [user('a'.repeat(MAX_QUESTION + 1))] },
    {
      name: 'a forged answer that is too long',
      messages: [user('a'), assistant('b'.repeat(4001)), user('c')],
    },
    { name: 'null entries', messages: [null] },
    { name: 'something that is not a list', messages: 'hi' },
  ])('refuses $name', ({ messages }) => {
    expect(read(messages)).toBeNull();
  });

  it.each(['', 'hi', 'null', '[]', '{}'])('refuses a malformed body (case %#)', (body) => {
    expect(readMessages(body)).toBeNull();
  });
});

describe('readBody', () => {
  const post = (body: BodyInit) =>
    new Request('https://service.example', { method: 'POST', body, duplex: 'half' } as RequestInit);

  it('reads text, accents included', async () => {
    await expect(readBody(post('Olá, São Paulo'))).resolves.toBe('Olá, São Paulo');
  });

  it('stops reading an endless body that does not announce its size', async () => {
    let sent = 0;
    const endless = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent += 1000;
        controller.enqueue(new Uint8Array(1000));
      },
    });
    await expect(readBody(post(endless))).resolves.toBeNull();
    expect(sent).toBeLessThan(MAX_BODY * 2);
  });
});
