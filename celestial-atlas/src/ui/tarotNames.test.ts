import { describe, expect, it } from 'vitest';
import { EN } from '../engine/atlas';
import { cardsIn, decksIn, spreadsIn } from '../engine/localize';
import { DE } from '../i18n/content/de';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';
import { de } from '../i18n/strings.de';
import { en } from '../i18n/strings';
import { es } from '../i18n/strings.es';
import { fr } from '../i18n/strings.fr';
import { TAROT_CARD_NAMES, TAROT_DECK_NAMES, TAROT_ORIENTATION, TAROT_SPREADS } from './tarotNames';

// Regenerate tarotNames.ts if this fails after the tarot text changes.
describe('tarot names shared with the website', () => {
  it('match the app content in every language', () => {
    for (const [l, c, s] of [['en', EN, en], ['es', ES, es], ['fr', FR, fr], ['de', DE, de]] as const) {
      expect(TAROT_CARD_NAMES[l]).toEqual(Object.fromEntries(cardsIn(c).map(x => [x.id, x.name])));
      expect(TAROT_SPREADS[l]).toEqual(Object.fromEntries(spreadsIn(c).map(x => [x.id, { name: x.name, positions: x.positions }])));
      expect(TAROT_DECK_NAMES[l]).toEqual(Object.fromEntries(decksIn(c).map(x => [x.id, x.name])));
      expect(TAROT_ORIENTATION[l]).toEqual({ upright: s.common.upright, reversed: s.common.reversed });
    }
  });
});
