// Writes the card backs for the Silver Age and Neon Circuit decks
// to src/assets/cards/{deckId}-back.svg. The painted decks' own build scripts
// (traditional-deck, provencal-deck, cat-deck) write theirs. Run from celestial-atlas/:
//   node scripts/card-backs/build.ts
import fs from 'node:fs';
import path from 'node:path';
import { checkSvg } from '../deck-kit/core.ts';
import { BACKS } from './backs.ts';

const out = path.resolve(import.meta.dirname, '../../src/assets/cards');
for (const [deck, draw] of Object.entries(BACKS)) {
  const svg = draw();
  checkSvg(`${deck}-back`, svg);
  fs.writeFileSync(path.join(out, `${deck}-back.svg`), svg);
  console.log(`Wrote ${deck}-back.svg (${Math.round(svg.length / 1024)} KB).`);
}
