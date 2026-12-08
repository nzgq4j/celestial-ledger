import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import TAROT_CARDS from '../engine/tarotData';
import { DECKS } from '../engine/tarotDecks';

const cards = fileURLToPath(new URL('../assets/cards/', import.meta.url));

/** Decks drawn in full by the generators in scripts/. */
const GENERATED = ['traditional', 'provencal', 'techno', 'cat', 'comic'];

describe.each(GENERATED)('%s deck art', (deck) => {
  const dir = `${cards}${deck}/`;

  it('has one SVG for each of the 78 cards and nothing else', () => {
    const files = readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
    expect(files).toEqual(TAROT_CARDS.map(c => `${c.id}.svg`).sort());
    expect(files).toHaveLength(78);
  });

  it('draws every card at the 5:8 card ratio with no broken values', () => {
    for (const card of TAROT_CARDS) {
      const svg = readFileSync(`${dir}${card.id}.svg`, 'utf8');
      expect(svg, card.id).toMatch(/viewBox="0 0 300 480"/);
      expect(svg, card.id).not.toMatch(/NaN|undefined/);
      expect(svg.length, card.id).toBeLessThan(40_000);
    }
  });
});

describe('card backs', () => {
  it.each(DECKS.map(d => d.id))('%s has a back that looks the same either way up', (deck) => {
    const svg = readFileSync(`${cards}${deck}-back.svg`, 'utf8');
    expect(svg).toMatch(/viewBox="0 0 300 480"/);
    expect(svg).not.toMatch(/NaN|undefined/);
    expect(svg).toContain('rotate(180 150 240)');
    expect(svg.length).toBeLessThan(40_000);
  });
});
