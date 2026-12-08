// Writes the Provençal deck: one SVG per card, named by card id, into
// src/assets/cards/provencal/. Run from celestial-atlas/:
//   node scripts/provencal-deck/build.ts
// The card back is written to src/assets/cards/provencal-back.svg.
import fs from 'node:fs';
import path from 'node:path';
import { majors } from './majors.ts';
import { minors } from './minors.ts';
import { back } from './back.ts';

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
// The card back sits beside the faces so the 78-card folder holds faces only.
const backSvg = back();
if (backSvg.includes('NaN') || backSvg.includes('undefined')) throw new Error('The card back has invalid markup.');
fs.writeFileSync(path.join(out, '..', 'provencal-back.svg'), backSvg);
console.log(`Wrote ${ids.length} cards (${Math.round(total / 1024)} KB) to ${path.relative(process.cwd(), out)}.`);
