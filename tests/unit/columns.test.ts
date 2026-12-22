import { describe, expect, it } from 'vitest';
import { skillCategories } from '~/content/skills';
import { splitColumns } from '~/lib/columns';

const self = (n: number) => n;

describe('splitColumns', () => {
  it('balances the columns without reordering', () => {
    expect(splitColumns([3, 1, 2], self)).toEqual([[3], [1, 2]]);
    expect(splitColumns([1, 1, 1, 9], self)).toEqual([[1, 1, 1], [9]]);
  });

  it('prefers the shorter first column on a tie', () => {
    expect(splitColumns([1, 2, 1], self)).toEqual([[1], [2, 1]]);
  });

  it('handles short lists', () => {
    expect(splitColumns([], self)).toEqual([[], []]);
    expect(splitColumns([5], self)).toEqual([[], [5]]);
  });
});

describe('skill categories', () => {
  it('give each skill a single home, except Flutter', () => {
    const skills = skillCategories.flatMap(({ items }) => [...items] as string[]);
    const repeated = skills.filter((skill, i) => skills.indexOf(skill) !== i);
    expect(repeated).toEqual(['Flutter', 'Flutter']);
    for (const { title, items } of skillCategories) {
      expect(new Set<string>(items).size, title).toBe(items.length);
    }
  });
});
