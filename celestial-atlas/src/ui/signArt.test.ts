import { describe, expect, it } from 'vitest';
import { EN, SIGNS } from '../engine/atlas';
import { DE } from '../i18n/content/de';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';
import { CONSTELLATIONS, SIGN_GLYPHS, SIGN_NAMES, SIGN_SLUGS, WEEK_OF } from './signArt';

describe('sign art shared with the website', () => {
  it('matches the app content in every language', () => {
    for (const [l, c] of [['en', EN], ['es', ES], ['fr', FR], ['de', DE]] as const) {
      expect(SIGN_NAMES[l]).toEqual(c.signs.map(s => s.name));
      expect(WEEK_OF[l]).toBe(c.horoscope.weekOf);
    }
    expect(SIGN_GLYPHS).toEqual(SIGNS.map(s => s.glyph));
  });

  it('has a constellation for every sign, with edges between real points', () => {
    for (const slug of SIGN_SLUGS) {
      const c = CONSTELLATIONS[slug];
      expect(c.points.length).toBeGreaterThan(2);
      for (const [a, b] of c.edges) expect(c.points[a] && c.points[b]).toBeTruthy();
    }
  });
});
