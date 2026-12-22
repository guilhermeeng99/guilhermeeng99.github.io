import { describe, expect, it } from 'vitest';
import { splitLinks } from '~/lib/split-links';

describe('splitLinks', () => {
  it('links web and email addresses, without the punctuation after them', () => {
    expect(splitLinks('See (https://a.dev/x/), or write to me@a.dev.')).toEqual([
      { text: 'See (' },
      { text: 'https://a.dev/x/', href: 'https://a.dev/x/' },
      { text: '), or write to ' },
      { text: 'me@a.dev', href: 'mailto:me@a.dev' },
      { text: '.' },
    ]);
  });

  it.each(['No links here.', 'javascript:alert(1)', 'http://old.example', '<a href="x">y</a>'])(
    'leaves %j as text',
    (text) => {
      expect(splitLinks(text)).toEqual([{ text }]);
    },
  );
});
