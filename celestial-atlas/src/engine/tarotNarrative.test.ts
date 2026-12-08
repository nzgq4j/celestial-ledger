import { describe, expect, it } from 'vitest';
import TAROT_CARDS from './tarotData';
import { SPREADS, buildNarrative, drawSpread, narrativeParagraphs } from './tarotDecks';

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

describe('combined reading paragraphs', () => {
  it.each(SPREADS.map(s => [s.id, s] as const))('%s groups every position exactly once', (_, spread) => {
    expect(spread.paragraphs.reduce((a, b) => a + b, 0)).toBe(spread.positions.length);
    const drawn = drawSpread(TAROT_CARDS, spread.positions, seeded(7));
    const paras = narrativeParagraphs(drawn, undefined, spread.paragraphs);
    expect(paras).toHaveLength(spread.paragraphs.length);
    const text = paras.join(' ');
    for (const d of drawn) expect(text).toContain(d.card.name);
  });

  it('splits the Life & Love Grand Spread into six paragraphs, love positions together', () => {
    const grand = SPREADS.find(s => s.id === 'grand')!;
    const paras = narrativeParagraphs(drawSpread(TAROT_CARDS, grand.positions, seeded(3)), undefined, grand.paragraphs);
    expect(paras).toHaveLength(6);
    expect(paras[1].split('\n')).toHaveLength(3);
    expect(paras[1]).toMatch(/love: current state[\s\S]*love: what you need[\s\S]*love: obstacle/);
  });

  it('falls back to three cards a paragraph and joins paragraphs with a blank line', () => {
    const positions = ['A', 'B', 'C', 'D', 'E'];
    const drawn = drawSpread(TAROT_CARDS, positions, seeded(11));
    expect(narrativeParagraphs(drawn)).toHaveLength(2);
    expect(buildNarrative(drawn).split('\n\n')).toHaveLength(2);
  });
});
