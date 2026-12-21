import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { otherTheme, readTokenColor, resolveTheme } from '~/lib/theme';

describe('resolveTheme', () => {
  it('defaults to light when nothing is stored', () => {
    expect(resolveTheme(null)).toBe('light');
  });

  it('honors an explicit dark choice', () => {
    expect(resolveTheme('dark')).toBe('dark');
  });

  it('falls back to light for unknown values', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('sepia')).toBe('light');
  });
});

describe('otherTheme', () => {
  it('flips between the two themes', () => {
    expect(otherTheme('light')).toBe('dark');
    expect(otherTheme('dark')).toBe('light');
  });
});

// Read from disk: Vitest's CSS pipeline does not return ?raw stylesheet source.
const tokensCss = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

describe('readTokenColor', () => {
  it('reads the palette from tokens.css', () => {
    expect(readTokenColor(tokensCss, 'paper')).toBe('#EFF1EE');
    expect(readTokenColor(tokensCss, 'ink')).toBe('#161412');
  });

  it('throws for a missing token', () => {
    expect(() => readTokenColor(tokensCss, 'nope')).toThrow();
  });
});
