import { describe, expect, it } from 'vitest';
import { dayTitle, glyph, monthRange, shiftMonth, signName } from './blueskyCalendar';

describe('Bluesky calendar helpers', () => {
  it('gives a month\'s UTC days and its first weekday (Monday = 0)', () => {
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31', days: 31, firstWeekday: 1 });
    expect(monthRange('2027-02')).toEqual({ from: '2027-02-01', to: '2027-02-28', days: 28, firstWeekday: 0 });
    expect(monthRange('2028-02').days).toBe(29);
  });

  it('moves between months across years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });

  it('names signs and days', () => {
    expect(signName('sagittarius')).toBe('Sagittarius');
    expect(glyph('aries')).toBe('♈︎');
    expect(glyph('unknown')).toBe('•');
    expect(dayTitle('2026-12-16')).toBe('Wednesday 16 December');
  });
});
