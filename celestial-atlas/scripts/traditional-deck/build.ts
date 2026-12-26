// Writes the Traditional deck: Renaissance panel paintings in a gilded frame.
// Run from celestial-atlas/:
//   node scripts/traditional-deck/build.ts
//
// The paintings were made for this deck with an image generator; the frame,
// numerals and emblems are drawn here. deck-kit/painted-build.ts lists the outputs.
import path from 'node:path';
import { buildPaintedDeck } from '../deck-kit/painted-build.ts';
import { DYE, frame } from './frame.ts';

await buildPaintedDeck({
  id: 'traditional',
  paintings: path.resolve(import.meta.dirname, 'paintings'),
  frame,
  ground: (kind) => DYE[kind].ground,
});
