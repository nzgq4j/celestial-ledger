import { describe, expect, it } from 'vitest';
import { EN, numCompat } from '../engine/atlas';
import { numCompatKind } from '../engine/numCompatKind';
import { DE } from '../i18n/content/de';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';
import { CORE_NUMBER_NAMES, NUMBER_MEANINGS, NUM_COMPAT_BANDS } from './numberNames';

// Regenerate numberNames.ts if this fails after the numerology text changes.
describe('numerology names shared with the website', () => {
  it('match the app content in every language', () => {
    for (const [l, c] of [['en', EN], ['es', ES], ['fr', FR], ['de', DE]] as const) {
      expect(NUMBER_MEANINGS[l]).toEqual(Object.fromEntries(Object.entries(c.num).map(([k, v]) => [k, { title: v.title, keywords: v.keywords }])));
      expect(CORE_NUMBER_NAMES[l]).toEqual(Object.fromEntries(Object.entries(c.numTypes).map(([k, v]) => [k, v.label])));
      for (const k of ['mirror', 'natural', 'complementary', 'growth'] as const) expect(NUM_COMPAT_BANDS[l][k]).toBe(c.compat.num[k].band);
    }
  });

  it('give every pair of Life Paths the band and score the app shows', () => {
    const lifePaths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
    for (const a of lifePaths) for (const b of lifePaths) {
      const { kind, score } = numCompatKind(a, b);
      expect(numCompat(a, b, EN)).toMatchObject({ band: NUM_COMPAT_BANDS.en[kind], score });
    }
  });
});
