import { describe, expect, it } from 'vitest';
import { daysInMonth, personalDay, personalMonth, personalYear, personalYearSteps, reduce, universalYear, validBirthMonthDay } from './cycles';
import { cycles } from './energy';
import { numbersCore } from './atlas';

describe('numerology cycles', () => {
  it('reduces 2027 to a 2 Universal Year (2+0+2+7 = 11, then 1+1)', () => {
    expect(universalYear(2027)).toBe(2);
    expect(reduce(2027)).toBe(11); // master numbers are kept only where asked for
    expect(personalYearSteps(1, 1, 2027).year).toEqual({ value: 2027, sum: 11, reduced: 2 });
  });

  it('produces every Personal Year from 1 to 9 in 2027, and nothing else', () => {
    const seen = new Set<number>();
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysInMonth(m, 2000); d++) seen.add(personalYear(m, d, 2027));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('matches worked examples', () => {
    expect(personalYear(2, 29, 2027)).toBe(6); // 2 + (2+9=11→2) + 2
    expect(personalYear(7, 14, 2027)).toBe(5); // 7 + 5 + 2 = 14 → 5
    expect(personalYear(11, 29, 2027)).toBe(6); // (1+1) + 2 + 2
    expect(personalYear(12, 31, 2026)).toBe(8); // 3 + 4 + (2+0+2+6=10→1) = 8
  });

  it('keeps the cycle moving by one each calendar year', () => {
    for (const [m, d] of [[1, 1], [2, 29], [12, 31], [6, 15]] as const)
      for (let y = 2020; y < 2035; y++) expect(personalYear(m, d, y + 1)).toBe((personalYear(m, d, y) % 9) + 1);
  });

  it('turns over on 1 January (calendar-year cycle)', () => {
    const dec = cycles('2026-12-31', '1990-07-14');
    const jan = cycles('2027-01-01', '1990-07-14');
    expect(dec.year).toBe(personalYear(7, 14, 2026));
    expect(jan.year).toBe(personalYear(7, 14, 2027));
    expect(jan.month).toBe(personalMonth(jan.year, 1));
    expect(jan.day).toBe(personalDay(jan.month, 1));
  });

  it('gives the app the same numbers as before for every day of 2027', () => {
    const birth = '1984-02-29';
    for (let i = 0; i < 365; i++) {
      const d = new Date(2027, 0, 1 + i, 12);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const c = cycles(iso, birth);
      const n = numbersCore({ name: 'Test', date: birth }, d);
      expect([c.year, c.month, c.day]).toEqual([n.personalYear, n.personalMonth, n.personalDay]);
      // the earlier inline formula
      const old = reduce(reduce(2, false) + reduce(29, false) + reduce(2027, false), false);
      expect(c.year).toBe(old);
      expect([c.year, c.month, c.day].every((x) => x >= 1 && x <= 9)).toBe(true);
    }
  });

  it('validates birth month and day, allowing 29 February', () => {
    expect(validBirthMonthDay(2, 29)).toBe(true);
    expect(validBirthMonthDay(2, 30)).toBe(false);
    expect(validBirthMonthDay(4, 31)).toBe(false);
    expect(validBirthMonthDay(13, 1)).toBe(false);
    expect(validBirthMonthDay(0, 10)).toBe(false);
    expect(validBirthMonthDay(1.5, 10)).toBe(false);
    expect(daysInMonth(2, 2027)).toBe(28);
    expect(daysInMonth(2, 2028)).toBe(29);
  });
});
