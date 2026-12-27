import { describe, expect, it } from 'vitest';
import { numbers } from './atlas';
import { LUCKY_COUNT, LUCKY_MAX, LUCKY_STEP, luckyNumbers } from './lucky';

const PERSON = { name: 'Amelia Rose Laurent', date: '1991-07-28' };
const on = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);
const values = (p: { name: string; date: string }, at: Date) => luckyNumbers(numbers(p, at)).items.map(i => i.value);

describe('lucky numbers', () => {
  // Golden fixtures, worked out by hand from the rule in lucky.ts.
  it('matches the worked example with a name', () => {
    const n = numbers(PERSON, on(2027, 1, 7));
    // 28 July 1991: 7 + 28 (1) + 1991 (20, 2) = 10, Life Path 1; Birthday 1.
    // 2027 (11, 2): Personal Year 7 + 1 + 2 = 10, 1; Personal Month 2; Personal Day 9.
    expect(n).toMatchObject({ lifePath: 1, birthday: 1, personalYear: 1, personalMonth: 2, personalDay: 9 });
    const e = n.expression, s = n.soulUrge;
    const at = (key: string, v: number) => ({ key, value: v });
    const byParts = luckyNumbers(n).items.map(i => ({ parts: i.parts, op: i.op, result: i.result }));
    expect(byParts).toHaveLength(6);
    expect(byParts).toEqual(expect.arrayContaining([
      { parts: [at('personalDay', 9)], op: null, result: 9 },
      { parts: [at('lifePath', 1), at('personalDay', 9)], op: '×', result: 9 },
      { parts: [at('personalMonth', 2), at('date', 7)], op: '×', result: 14 },
      { parts: [at('expression', e), at('date', 7)], op: '×', result: e * 7 },
      { parts: [at('soulUrge', s), at('personalDay', 9)], op: '×', result: s * 9 },
      { parts: [at('core', 1 + e + s + n.personality + 1), at('date', 7)], op: '+', result: 9 + e + s + n.personality },
    ]));
    expect(values(PERSON, on(2027, 1, 7))).toEqual([9, 14, 18, 23, 32, 36]);
  });

  it('uses birth-date numbers only when there is no name', () => {
    const { items } = luckyNumbers(numbers({ ...PERSON, name: '' }, on(2027, 1, 7)));
    expect(items.flatMap(i => i.parts.map(p => p.key))).not.toContain('expression');
    expect(items.flatMap(i => i.parts.map(p => p.key))).not.toContain('soulUrge');
    // 9; 1×9=9 → 18; 2×7=14; 1×7=7; 1×9=9 → 18 → 27; 1+1+7=9 → 18 → 27 → 36.
    expect(items.map(i => i.value)).toEqual([7, 9, 14, 18, 27, 36]);
  });

  it('counts on from 1 after 49', () => {
    for (let d = 1; d <= 31; d++) {
      for (const i of luckyNumbers(numbers(PERSON, on(2027, 3, d))).items) {
        const base = ((i.result - 1) % LUCKY_MAX) + 1;
        // The wrapped result, or up to five steps of nine on when that number was taken.
        const reach = Array.from({ length: LUCKY_COUNT }, (_, n) => ((base - 1 + n * LUCKY_STEP) % LUCKY_MAX) + 1);
        expect(reach).toContain(i.value);
      }
    }
  });

  it('always gives six different numbers from 1 to 49, lowest first, the same all day', () => {
    for (const name of [PERSON.name, '', 'Lynn', '美']) {
      for (const date of ['1900-01-01', '1975-11-29', '1991-07-28', '2004-02-29']) {
        for (let k = 0; k < 366; k++) {
          const v = values({ name, date }, on(2028, 1, 1 + k));
          expect(new Set(v).size).toBe(LUCKY_COUNT);
          expect(v).toEqual([...v].sort((a, b) => a - b));
          expect(v[0]).toBeGreaterThanOrEqual(1);
          expect(v[5]).toBeLessThanOrEqual(LUCKY_MAX);
        }
      }
    }
    expect(values(PERSON, new Date(2027, 4, 3, 0, 1))).toEqual(values(PERSON, new Date(2027, 4, 3, 23, 59)));
  });

  it('changes from one day to the next', () => {
    for (let k = 0; k < 365; k++) expect(values(PERSON, on(2027, 1, 1 + k))).not.toEqual(values(PERSON, on(2027, 1, 2 + k)));
  });

  it('gives every number evidence tied to the numerology record', () => {
    const n = numbers(PERSON, on(2027, 1, 7));
    const { items, evidence } = luckyNumbers(n);
    for (const i of items) expect(evidence[i.evidenceId]).toMatchObject({ recordId: n.record.id, subject: 'lucky' });
    expect(new Set(items.map(i => i.evidenceId)).size).toBe(LUCKY_COUNT);
  });
});
