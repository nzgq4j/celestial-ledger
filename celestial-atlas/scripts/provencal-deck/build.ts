// Writes the Provençal deck: one SVG per card, named by card id, into
// src/assets/cards/provencal/. Run from celestial-atlas/:
//   node scripts/provencal-deck/build.ts
import fs from 'node:fs';
import path from 'node:path';
import { majors } from './majors.ts';
import { minors } from './minors.ts';

const out = path.resolve(import.meta.dirname, '../../src/assets/cards/provencal');
const cards = { ...majors(), ...minors() };
const ids = Object.keys(cards);
if (ids.length !== 78) throw new Error(`Expected 78 cards, built ${ids.length}.`);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
let total = 0;
for (const [id, svg] of Object.entries(cards)) {
  if (!svg.startsWith('<svg') || svg.includes('NaN') || svg.includes('undefined')) throw new Error(`Card ${id} has invalid markup.`);
  fs.writeFileSync(path.join(out, `${id}.svg`), svg);
  total += svg.length;
}
console.log(`Wrote ${ids.length} cards (${Math.round(total / 1024)} KB) to ${path.relative(process.cwd(), out)}.`);
