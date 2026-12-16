import { describe, expect, it } from 'vitest';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';
import { DE } from '../i18n/content/de';
import { EN } from './atlas';
import { cardsIn } from './localize';
import TAROT_CARDS, { type TarotCard } from './tarotData';
import { SPREADS, drawSpread, type DrawnCard } from './tarotDecks';
import { synthesizeReading } from './tarotSynthesis';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const byId = (id: string) => TAROT_CARDS.find(c => c.id === id)!;
const pick = (ids: string[], reversed: boolean[] = []): DrawnCard<TarotCard>[] =>
  ids.map((id, i) => ({ card: byId(id), reversed: reversed[i] ?? false, position: `P${i}` }));

describe('synthesizeReading', () => {
  it('fills every placeholder for every spread and language', () => {
    for (const c of [EN, ES, FR, DE]) {
      const cards = cardsIn(c);
      for (const spread of SPREADS) {
        for (let seed = 1; seed <= 25; seed++) {
          const paras = synthesizeReading(drawSpread(cards, spread.positions, seeded(seed)), spread.id, c.tarot.synthesis);
          expect(paras.length).toBeGreaterThanOrEqual(2);
          for (const p of paras) expect(p).not.toMatch(/\{\w+\}|undefined|NaN/);
        }
      }
    }
  });

  it('names every drawn card in the reading', () => {
    const drawn = drawSpread(TAROT_CARDS, SPREADS.find(s => s.id === 'grand')!.positions, seeded(7));
    const text = synthesizeReading(drawn, 'grand').join('\n');
    for (const d of drawn) expect(text).toContain(d.card.name);
  });

  it('reads the balance of the spread as a whole', () => {
    const drawn = pick(['swords-2', 'swords-4', 'swords-9', 'major-16', 'major-18', 'cups-2', 'wands-10', 'wands-11', 'pentacles-12', 'major-0']);
    const [shape] = synthesizeReading(drawn, 'celtic');
    expect(shape).toContain('3 Major Arcana among the 10 cards');
    expect(shape).toContain('Swords lead with 3 cards, putting thought and decisions at the centre.');
    expect(shape).toContain('3 court cards');
    expect(shape).toContain('Three of Swords and Three of Cups share the number 3');
  });

  it('describes the elemental link between key positions and the overall tone', () => {
    // Celtic Cross: Present (Ace of Wands, fire) crossed by Challenge (Two of Cups, water).
    const drawn = pick(['wands-0', 'cups-1', 'swords-2', 'pentacles-3', 'major-17', 'major-19', 'cups-5', 'wands-6', 'swords-7', 'major-21'], [true, true, true, true, true, true, true, false, false, false]);
    const last = synthesizeReading(drawn, 'celtic').at(-1)!;
    expect(last).toContain('Ace of Wands reversed and Two of Cups reversed pull in different directions (fire and water)');
    expect(last).toContain('this is a reading about inner work');
    expect(last).toContain('The thread to follow first is Six of Cups reversed.');
    expect(last).toContain('not a fixed forecast');
  });

  it('tells a daily draw in one line plus a closing', () => {
    const paras = synthesizeReading(pick(['major-17']), 'daily');
    expect(paras[0]).toBe('The Star (hope and renewal) sets the tone for today.');
    expect(paras).toHaveLength(2);
    // One card: no sentence comparing the cards, only the reflection.
    expect(paras[1]).toBe(EN.tarot.synthesis.closing.reflect);
    expect(synthesizeReading(pick(['major-17'], [true]), 'daily')[1]).toBe(EN.tarot.synthesis.closing.reflect);
    for (const c of [ES, FR, DE]) {
      const t = c.tarot.synthesis;
      const one = synthesizeReading(pick(['major-17']), 'daily', t);
      expect(one[1]).toBe(t.closing.reflect);
      for (const tone of [t.closing.open, t.closing.mixed, t.closing.inward]) expect(one.join(' ')).not.toContain(tone);
    }
  });
});
