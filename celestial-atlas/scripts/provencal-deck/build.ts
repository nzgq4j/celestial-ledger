// Writes the Provençal deck: oil paintings in a printed-cotton frame.
// Run from celestial-atlas/:
//   node scripts/provencal-deck/build.ts
//
// The paintings were made for this deck with an image generator; the frame,
// numerals and emblems are drawn here. deck-kit/painted-build.ts lists the outputs.
import path from 'node:path';
import { buildPaintedDeck } from '../deck-kit/painted-build.ts';
import { DYE, frame } from './frame.ts';

await buildPaintedDeck({
  id: 'provencal',
  paintings: path.resolve(import.meta.dirname, 'paintings'),
  frame,
  ground: (kind) => DYE[kind === 'back' ? 'major' : kind].ground,
});
