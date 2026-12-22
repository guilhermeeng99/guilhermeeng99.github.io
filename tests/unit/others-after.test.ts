import { describe, expect, it } from 'vitest';
import { othersAfter } from '~/lib/others-after';

describe('othersAfter', () => {
  const items = ['a', 'b', 'c', 'd'];

  it.each([
    [0, ['b', 'c', 'd']],
    [1, ['c', 'd', 'a']],
    [3, ['a', 'b', 'c']],
  ])('starts after position %i and wraps around', (index, expected) => {
    expect(othersAfter(items, index)).toEqual(expected);
  });

  it('leaves the source list untouched', () => {
    othersAfter(items, 2);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });
});
