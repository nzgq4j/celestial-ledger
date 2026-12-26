// Writes the Silver Age deck (deck id comic): 1960s comic-book paintings in an
// inked, halftone-dotted frame. Run from celestial-atlas/:
//   node scripts/comic-deck/build.ts
//
// The paintings were made for this deck with an image generator; the frame,
// numerals and emblems are drawn here. deck-kit/painted-build.ts lists the outputs.
import path from 'node:path';
import { buildPaintedDeck } from '../deck-kit/painted-build.ts';
import { INK, frame } from './frame.ts';

await buildPaintedDeck({
  id: 'comic',
  paintings: path.resolve(import.meta.dirname, 'paintings'),
  frame,
  ground: () => INK,
  // The halftone dots and paper grain make larger files than the other decks.
  quality: 54,
});
