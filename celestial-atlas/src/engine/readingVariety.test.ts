import { describe, expect, it } from 'vitest';
import { contentFor } from '../i18n';
import { fill } from '../i18n/strings';
import { SIGNS, horoscope, numCompat, signCompat, type Period } from './atlas';

const LOCALES = ['en', 'es', 'fr', 'de'] as const;
const PERIODS: Period[] = ['daily', 'weekly', 'monthly'];
const DAYS = [new Date(2026, 11, 19, 12), new Date(2027, 2, 3, 12), new Date(2027, 6, 30, 12)];
const LIFE_PATHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const signs = Array.from({ length: 12 }, (_, i) => i);

describe.each(LOCALES)('reading variety (%s)', locale => {
  const c = contentFor(locale);

  it('has enough lines for every sign to get its own', () => {
    for (const pool of [c.horoscope.focus, c.horoscope.reflect]) expect(pool.length).toBeGreaterThanOrEqual(12);
    for (const pool of Object.values(c.horoscope.open)) expect(pool.length).toBeGreaterThanOrEqual(3);
  });

  it('holds 240 distinct love, work and wellbeing lines', () => {
    for (const pool of [c.horoscope.love, c.horoscope.work, c.horoscope.well]) {
      expect(pool.length).toBe(240);
      expect(new Set(pool).size).toBe(240);
    }
  });

  it('holds 20 distinct compatibility texts for every kind of pairing', () => {
    const t = c.compat;
    const pools = [...(['mirror', 'opposite', 'same', 'support', 'tense'] as const).map(k => t.sign[k].body), ...Object.values(t.sign.modality), ...(['mirror', 'natural', 'complementary', 'growth'] as const).map(k => t.num[k].body)];
    expect(pools).toHaveLength(15);
    for (const pool of pools) {
      expect(pool).toHaveLength(20);
      expect(new Set(pool).size).toBe(20);
    }
  });

  it('gives pairings of one kind different texts', () => {
    // Which of the 20 bodies a pairing reads, found by the text it starts with.
    const used = new Map<string, Set<number>>(), count = new Map<string, number>();
    const note = (kind: string, idx: number) => { (used.get(kind) ?? used.set(kind, new Set()).get(kind)!).add(idx); count.set(kind, (count.get(kind) ?? 0) + 1); };
    for (const a of signs) for (const b of signs.filter(x => x >= a)) {
      const text = signCompat(a, b, c).text, ea = c.elements[SIGNS[a].element], eb = c.elements[SIGNS[b].element];
      const names = { sa: c.signs[a].name, sb: c.signs[b].name, element: ea, a: ea, b: eb };
      for (const kind of ['mirror', 'opposite', 'same', 'support', 'tense'] as const) {
        const idx = c.compat.sign[kind].body.findIndex(t => text.startsWith(fill(t, names)));
        if (idx >= 0) note(`sign-${kind}`, idx);
      }
    }
    for (const a of LIFE_PATHS) for (const b of LIFE_PATHS.filter(x => x >= a)) {
      const text = numCompat(a, b, c).text;
      for (const kind of ['mirror', 'natural', 'complementary', 'growth'] as const) {
        const idx = c.compat.num[kind].body.findIndex(t => text.startsWith(fill(t, { a, b })));
        if (idx >= 0) note(`num-${kind}`, idx);
      }
    }
    expect(used.size).toBe(9);
    for (const [kind, set] of used) expect(set.size).toBe(Math.min(count.get(kind)!, 20));
  });

  it.each(PERIODS)('gives the twelve signs different %s horoscopes', period => {
    for (const day of DAYS) {
      const hs = signs.map(i => horoscope(i, period, day, 3, c));
      for (const k of ['love', 'work', 'well', 'focus', 'reflect', 'loveMore', 'workMore'] as const) expect(new Set(hs.map(h => h[k])).size).toBe(12);
      // The opening line differs between the three signs of each element.
      for (let e = 0; e < 4; e++) {
        const trio = [e, e + 4, e + 8].map(i => hs[i].overview.split(hs[i].sign.name)[0]);
        expect(new Set(trio).size).toBe(3);
      }
    }
  });

  it('changes from day to day for the same sign', () => {
    const a = horoscope(5, 'daily', DAYS[0], 3, c), b = horoscope(5, 'daily', new Date(2026, 11, 20, 12), 3, c);
    expect([a.love, a.work, a.well, a.focus, a.reflect]).not.toEqual([b.love, b.work, b.well, b.focus, b.reflect]);
  });

  it('opens every sign pairing with its own words', () => {
    const openings = new Set(signs.flatMap(a => signs.map(b => signCompat(a, b, c).text.split(/[.!?]\s/)[0])));
    expect(openings.size).toBe(144);
    for (const a of signs) for (const b of signs) expect(signCompat(a, b, c).text).not.toMatch(/\{\w+\}/);
  });

  it('opens every Life Path pairing with its own words', () => {
    const openings = new Set(LIFE_PATHS.flatMap(a => LIFE_PATHS.map(b => numCompat(a, b, c).text.split(/[.!?:]\s/)[0])));
    expect(openings.size).toBe(144);
    for (const a of LIFE_PATHS) for (const b of LIFE_PATHS) expect(numCompat(a, b, c).text).not.toMatch(/\{\w+\}/);
  });

  it('leaves no placeholders in horoscopes', () => {
    for (const p of PERIODS) for (const i of signs) {
      const h = horoscope(i, p, DAYS[0], 3, c);
      expect([h.overview, h.love, h.work, h.well, h.focus, h.reflect, h.loveMore, h.workMore, h.wellMore].join(' ')).not.toMatch(/\{\w+\}/);
    }
  });
});
