import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import TAROT_CARDS from '../engine/tarotData';
import { DECKS } from '../engine/tarotDecks';

const cards = fileURLToPath(new URL('../assets/cards/', import.meta.url));

/** Decks painted as WebP, framed by their generator in scripts/. */
const PAINTED = ['traditional', 'provencal', 'techno', 'cat', 'comic'];

describe.each(PAINTED)('%s deck art', (deck) => {
  const dir = `${cards}${deck}/`;

  it('has one WebP for each of the 78 cards and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual(TAROT_CARDS.map(c => `${c.id}.webp`).sort());
  });

  it('has every card at the 5:8 card ratio, sharp enough for a phone and small enough to load', async () => {
    for (const card of TAROT_CARDS) {
      const file = readFileSync(`${dir}${card.id}.webp`);
      const { width, height, format } = await sharp(file).metadata();
      expect({ width, height, format }, card.id).toEqual({ width: 600, height: 960, format: 'webp' });
      expect(file.length, card.id).toBeLessThan(160_000);
    }
  });

  it('has a JPEG of every card for the server share images, which cannot draw WebP', () => {
    const share = fileURLToPath(new URL(`../../share-art/${deck}/`, import.meta.url));
    expect(readdirSync(share).sort()).toEqual(TAROT_CARDS.map(c => `${c.id}.jpg`).sort());
  });

  it('has a back that looks the same either way up', async () => {
    const back = readFileSync(`${cards}${deck}-back.webp`);
    const { width, height } = await sharp(back).metadata();
    expect({ width, height }).toEqual({ width: 600, height: 960 });
    // WebP noise alone gives a mean difference near 6; art one pixel off centre gives 15.
    const pixels = (turn: number) => sharp(back).rotate(turn).removeAlpha().raw().toBuffer();
    const [up, down] = await Promise.all([pixels(0), pixels(180)]);
    const mean = up.reduce((sum, v, i) => sum + Math.abs(v - down[i]), 0) / up.length;
    expect(mean).toBeLessThan(9);
  });
});

it('covers every deck the app offers', () => {
  expect(DECKS.map(d => d.id).sort()).toEqual([...PAINTED].sort());
});
