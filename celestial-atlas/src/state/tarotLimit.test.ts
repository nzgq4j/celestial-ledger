import { describe, expect, it } from 'vitest';
import { checkDraw, recentDraws } from './tarotLimit';

const H = 3_600_000;
const now = Date.UTC(2026, 11, 19, 12);

describe('tarot draw limits', () => {
  it('gives a free member one draw in any 12 hours', () => {
    expect(checkDraw([], now, false)).toEqual({ ok: true, remaining: 0, nextAt: null });
    expect(checkDraw([now - 3 * H], now, false)).toEqual({ ok: false, remaining: 0, nextAt: now + 9 * H });
    expect(checkDraw([now - 13 * H], now, false).ok).toBe(true);
  });

  it('gives Atlas+ ten draws in any 24 hours', () => {
    const nine = Array.from({ length: 9 }, (_, i) => now - (i + 1) * H);
    expect(checkDraw(nine, now, true)).toEqual({ ok: true, remaining: 0, nextAt: null });
    const ten = [...nine, now - 20 * H];
    // The oldest draw, 20 hours ago, frees up in 4 hours.
    expect(checkDraw(ten, now, true)).toEqual({ ok: false, remaining: 0, nextAt: now + 4 * H });
    expect(checkDraw(ten.map(t => t - 25 * H), now, true).ok).toBe(true);
  });

  it('counts enough expiries after Atlas+ ends', () => {
    // Three draws in the last 12 hours on the free plan: the next opens when all three age out.
    const three = [now - 1 * H, now - 2 * H, now - 3 * H];
    expect(checkDraw(three, now, false).nextAt).toBe(now + 11 * H);
  });

  it('drops old and invalid times', () => {
    expect(recentDraws([now - 30 * H, Number.NaN, now - H, now + 5 * H], now)).toEqual([now - H]);
  });
});
