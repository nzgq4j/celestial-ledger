import { describe, expect, it } from 'vitest';
import { DOUBLE_TAP_MS, doubleTap } from './doubleTap';

describe('doubleTap', () => {
  it('is true on the second of two quick taps only', () => {
    const tap = doubleTap();
    expect([tap(1000), tap(1200), tap(1300)]).toEqual([false, true, false]);
  });

  it('ignores a single tap and two slow taps', () => {
    const tap = doubleTap();
    expect(tap(0)).toBe(false);
    expect(tap(DOUBLE_TAP_MS + 1)).toBe(false);
    expect(tap(DOUBLE_TAP_MS * 2 + 1)).toBe(true);
  });
});
