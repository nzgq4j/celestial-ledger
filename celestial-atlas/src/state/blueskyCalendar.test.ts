import { describe, expect, it } from 'vitest';
import { TAROT_CARDS, TAROT_DECKS, dayTitle, glyph, monthRange, postGlyph, postSubject, shiftMonth, signName } from './blueskyCalendar';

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

describe('Bluesky post marks and names', () => {
  it('marks and names each kind of post', () => {
    const tarot = { kind: 'tarot' as const, sign: null, subject: 'cat:major-0' };
    const number = { kind: 'numerology' as const, sign: null, subject: 'lifePath:11' };
    const sign = { kind: 'horoscope' as const, sign: 'leo', subject: null };
    expect(postGlyph(tarot)).toBe('✦︎');
    expect(postGlyph(number)).toBe('11');
    expect(postGlyph(sign)).toBe(glyph('leo'));
    expect(postSubject(tarot)).toBe('The Fool (The Whimsical Cats)');
    expect(postSubject(number)).toBe('Life Path 11');
    expect(postSubject(sign)).toBe('Leo');
    expect(TAROT_CARDS).toHaveLength(78);
    expect(TAROT_DECKS).toContain('traditional');
  });
});
