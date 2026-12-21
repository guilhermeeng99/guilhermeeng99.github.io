import { describe, expect, it } from 'vitest';
import { formatCount, parseCount } from '~/lib/count';

describe('parseCount', () => {
  it('splits value and suffix', () => {
    expect(parseCount('12M+')).toEqual({ value: 12, suffix: 'M+', decimals: 0 });
  });

  it('keeps decimals', () => {
    expect(parseCount('4.5M+')).toEqual({ value: 4.5, suffix: 'M+', decimals: 1 });
  });

  it('handles plain numbers', () => {
    expect(parseCount('14')).toEqual({ value: 14, suffix: '', decimals: 0 });
  });

  it('returns null for non-numeric values', () => {
    expect(parseCount('N/A')).toBeNull();
    expect(parseCount('')).toBeNull();
  });
});

describe('formatCount', () => {
  it('renders frames with the source precision and suffix', () => {
    const twelve = parseCount('12M+');
    const fourAndHalf = parseCount('4.5M+');
    if (!twelve || !fourAndHalf) throw new Error('parse failed');
    expect(formatCount(6.4, twelve)).toBe('6M+');
    expect(formatCount(4.5, fourAndHalf)).toBe('4.5M+');
  });
});
