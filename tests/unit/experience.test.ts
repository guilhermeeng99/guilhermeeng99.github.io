import { describe, expect, it } from 'vitest';
import { yearsOfExperience } from '~/lib/experience';

const FEB_2018 = { year: 2018, month: 2 };

describe('yearsOfExperience', () => {
  it('counts whole years since the start month', () => {
    expect(yearsOfExperience(FEB_2018, new Date(2026, 11, 21))).toBe(8);
  });

  it('turns over in the start month, not before', () => {
    expect(yearsOfExperience(FEB_2018, new Date(2027, 0, 31))).toBe(8);
    expect(yearsOfExperience(FEB_2018, new Date(2027, 1, 1))).toBe(9);
  });

  it('never goes negative before the start', () => {
    expect(yearsOfExperience(FEB_2018, new Date(2017, 5, 1))).toBe(0);
  });
});
