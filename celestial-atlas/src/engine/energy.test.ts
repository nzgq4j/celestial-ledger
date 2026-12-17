import { describe, expect, it } from 'vitest';
import { numbersCore } from './atlas';
import { birthOf, cycles, dayEnergy, monthEnergy, weekEnergy, weekStart, yearEnergy } from './energy';

describe('energy calendar', () => {
  it('uses the same personal cycles as the Numbers screen', () => {
    const today = new Date(2026, 11, 17, 12);
    const n = numbersCore({ name: 'Test Person', date: '1990-07-04' }, today);
    expect(cycles('2026-12-17', '1990-07-04')).toEqual({ year: n.personalYear, month: n.personalMonth, day: n.personalDay, personal: true });
  });

  it('reduces universal cycles from the date alone', () => {
    // 2026 → 1; 1 + 12 → 4; 4 + 17 → 3.
    expect(cycles('2026-12-17', null)).toEqual({ year: 1, month: 4, day: 3, personal: false });
  });

  it('finds the New Moon of the 8 April 2024 eclipse', () => {
    const w = weekEnergy('2024-04-08', null);
    expect(w.start).toBe('2024-04-08');
    expect(w.lunations.find(l => l.phaseIdx === 0)).toMatchObject({ date: '2024-04-08', signIdx: 0 });
    expect(w.days[0].lunation?.phaseIdx).toBe(0);
    expect(w.days[0].moon.phaseIdx).toBe(0);
  });

  it('relates the day animal to the birth animal', () => {
    const birth = birthOf('1990-07-04'); // year of the Horse
    expect(birth?.branch).toBe(6);
    const d = dayEnergy('2000-01-01', birth); // a 戊午 (Horse) day
    expect(d.pillar.animal).toBe('horse');
    expect(d.relation).toBe('same');
  });

  it('builds a month with every day, its lunations and its solar months', () => {
    const m = monthEnergy(2026, 2, null);
    expect(m.days).toHaveLength(28);
    expect(m.lunations.filter(l => l.phaseIdx === 0)).toHaveLength(1);
    // The Tiger month begins at Lichun (the Sun at 315°), on 4 February in 2026.
    expect(m.solarMonths.map(s => [s.animal, s.from])).toEqual([['ox', '2026-02-01'], ['tiger', '2026-02-04']]);
    expect(m.sunSigns.map(s => s.signIdx)).toEqual([10, 11]); // Aquarius, then Pisces
  });

  it('tracks the slow planets and the lunar year through a year', () => {
    const y = yearEnergy(2026, null);
    expect(y.eastern).toMatchObject({ animal: 'horse', element: 'fire' });
    expect(y.jupiter.map(j => j.signIdx)).toEqual([3, 4]); // Cancer, then Leo
    expect(y.saturn.map(s => s.signIdx).slice(0, 2)).toEqual([11, 0]); // Pisces, then Aries
    expect(y.months).toHaveLength(12);
  });

  it('starts weeks on Monday', () => {
    expect(weekStart('2026-12-17')).toBe('2026-12-14');
  });
});
