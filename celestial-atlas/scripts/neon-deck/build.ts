// Writes the Neon Circuit deck (deck id techno): cyberpunk paintings in a
// glowing circuit-board frame. Run from celestial-atlas/:
//   node scripts/neon-deck/build.ts
//
// The paintings were made for this deck with an image generator; the frame,
// numerals and emblems are drawn here. deck-kit/painted-build.ts lists the outputs.
import path from 'node:path';
import { buildPaintedDeck } from '../deck-kit/painted-build.ts';
import { BOARD, frame } from './frame.ts';

await buildPaintedDeck({
  id: 'techno',
  paintings: path.resolve(import.meta.dirname, 'paintings'),
  frame,
  ground: () => BOARD,
});
