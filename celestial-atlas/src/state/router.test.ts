import { describe, expect, it } from 'vitest';
import { parsePath, pathFor } from './router';

describe('app addresses', () => {
  it('puts every screen under /m', () => {
    expect(pathFor({ tab: 'home' })).toBe('/m/today');
    expect(pathFor({ tab: 'stars', sub: 'chart' })).toBe('/m/stars/chart');
    expect(pathFor({ tab: 'profile' })).toBe('/m/profile');
    expect(pathFor({ tab: 'credits' })).toBe('/m/credits');
    expect(parsePath('/m/credits')).toEqual({ tab: 'credits' });
  });
  it('reads addresses with and without /m', () => {
    expect(parsePath('/m')).toEqual({ tab: 'home' });
    expect(parsePath('/m/')).toEqual({ tab: 'home' });
    expect(parsePath('/m/stars/chart')).toEqual({ tab: 'stars', sub: 'chart' });
    expect(parsePath('/m/reading/how-astrology-readings-work')).toEqual({ tab: 'reading', sub: 'how-astrology-readings-work' });
    expect(pathFor({ tab: 'reading', sub: 'birth-time-2' })).toBe('/m/reading/birth-time-2');
    expect(parsePath('/m/reading/Bad_Slug')).toEqual({ tab: 'reading' });
    expect(parsePath('/m/reading/-x')).toEqual({ tab: 'reading' });
    expect(parsePath('/m/profile/reading')).toEqual({ tab: 'profile', sub: 'reading' });
    expect(parsePath('/m/ask')).toEqual({ tab: 'ask' });
    expect(pathFor({ tab: 'ask' })).toBe('/m/ask');
    expect(parsePath('/today')).toEqual({ tab: 'home' });
    expect(parsePath('/profile')).toEqual({ tab: 'profile' });
    expect(parsePath('/')).toEqual({ tab: 'home' });
  });
  it('round-trips every address', () => {
    for (const r of [{ tab: 'numbers' as const }, { tab: 'tarot' as const }, { tab: 'numbers' as const, sub: 'cycles' }])
      expect(parsePath(pathFor(r))).toEqual(r);
  });
});
