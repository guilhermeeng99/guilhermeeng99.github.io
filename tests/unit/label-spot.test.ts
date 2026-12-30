import { describe, expect, it } from 'vitest';
import { labelSpot } from '~/lib/label-spot';

const label = { width: 100, height: 40 };
const view = { width: 1440, height: 900 };

describe('labelSpot', () => {
  it('sits centered under the pointer', () => {
    expect(labelSpot({ x: 500, y: 300 }, label, view)).toEqual({ x: 450, y: 322 });
  });

  it('stays inside the sides of the window', () => {
    expect(labelSpot({ x: 5, y: 300 }, label, view).x).toBe(12);
    expect(labelSpot({ x: 1435, y: 300 }, label, view).x).toBe(1328);
  });

  it('moves above the pointer when there is no room below', () => {
    expect(labelSpot({ x: 500, y: 826 }, label, view).y).toBe(848);
    expect(labelSpot({ x: 500, y: 827 }, label, view).y).toBe(775);
  });
});
