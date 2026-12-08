// Writes the Traditional deck (deck id "traditional"): one SVG per card, named
// by card id, into src/assets/cards/traditional/. Run from celestial-atlas/:
//   node scripts/traditional-deck/build.ts
import fs from 'node:fs';
import path from 'node:path';
import { checkSvg } from '../deck-kit/core.ts';
import { majors } from './majors.ts';
import { minors } from './minors.ts';

const out = path.resolve(import.meta.dirname, '../../src/assets/cards/traditional');
const cards = { ...majors(), ...minors() };
const ids = Object.keys(cards);
if (ids.length !== 78) throw new Error(`Expected 78 cards, built ${ids.length}.`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
let total = 0;
let largest = ['', 0] as [string, number];
for (const [id, svg] of Object.entries(cards)) {
  checkSvg(id, svg);
  if (svg.length > 40 * 1024) throw new Error(`Card ${id} is over 40 KB.`);
  fs.writeFileSync(path.join(out, `${id}.svg`), svg);
  total += svg.length;
  if (svg.length > largest[1]) largest = [id, svg.length];
}
console.log(`Wrote ${ids.length} cards (${Math.round(total / 1024)} KB, largest ${largest[0]} at ${(largest[1] / 1024).toFixed(1)} KB) to ${path.relative(process.cwd(), out)}.`);
