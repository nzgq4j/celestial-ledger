// The four suit emblems for the court cards' plaque, drawn centred on (0, 0)
// in a box about 20 × 19 units, with heavy outlines so they still read when a
// card is shown small.
//   Wands      a staff in leaf
//   Cups       a gold chalice
//   Swords     a steel sword with a gold hilt
//   Pentacles  a gold coin with a five-pointed star
import type { Suit } from '../deck-kit/painted-frame.ts';

const LINE = '#4a2410';
const GOLD = '#e2b340';

/** A fleur-de-lis pointing up at (0, 0), about 8 units tall at scale 1. */
export const fleur = (fill: string): string =>
  `<path fill="${fill}" d="M0 -4.4C1.7 -2.6 1.6 -0.8 0.8 0.7H-0.8C-1.6 -0.8 -1.7 -2.6 0 -4.4ZM1.3 0.7C1.6 -2 4.6 -2.6 4.5 -0.2C4.4 0.9 3.2 1.1 2.9 0.2C2.4 0 2.2 0.3 2.2 0.7ZM-1.3 0.7C-1.6 -2 -4.6 -2.6 -4.5 -0.2C-4.4 0.9 -3.2 1.1 -2.9 0.2C-2.4 0 -2.2 0.3 -2.2 0.7ZM-2.6 1.1H2.6V2H-2.6ZM-0.8 2.3H0.8L1.6 4H-1.6Z"/>`;

const leaf = (x: number, y: number, turn: number): string =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0Q-3 -3 0 -7Q3 -3 0 0Z" fill="#4c8a4e" stroke="#1f4426" stroke-width="0.8"/>`;

/** The points of a five-pointed star drawn in one line, as on a pentacle. */
const PENTAGRAM = [0, 2, 4, 1, 3]
  .map((i) => (i * 2 * Math.PI) / 5 - Math.PI / 2)
  .map((a) => `${(Math.cos(a) * 6.8).toFixed(2)} ${(Math.sin(a) * 6.8).toFixed(2)}`)
  .join('L');

const MARKS: Record<Suit, string> = {
  wands: `<g transform="rotate(24)"><path d="M-1.5 9.6L-1.2 -5H1.2L1.5 9.6Z" fill="#9a5f2c" stroke="${LINE}" stroke-width="0.9" stroke-linejoin="round"/>${leaf(0, -4, 0)}${leaf(-0.8, -3, -58)}${leaf(0.8, -3, 58)}${leaf(1, 4, 62)}</g>`,
  cups: `<path d="M-7 -8.4H7C7 -2.4 4.6 1 1.3 1.7V5.6C3.6 6 5 7 5.2 8.6H-5.2C-5 7 -3.6 6 -1.3 5.6V1.7C-4.6 1 -7 -2.4 -7 -8.4Z" fill="${GOLD}" stroke="${LINE}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-6.4 -5.8H6.4" stroke="${LINE}" stroke-width="0.8"/><circle cy="-2.6" r="1.7" fill="#a3202c" stroke="${LINE}" stroke-width="0.6"/>`,
  swords: `<g transform="rotate(35)"><path d="M-1.8 3.4V-8.4L0 -11.2L1.8 -8.4V3.4Z" fill="#dde4ec" stroke="#2f3a4e" stroke-width="0.9" stroke-linejoin="round"/><path d="M0 -9V3" stroke="#8d9bb0" stroke-width="0.6"/><path d="M-5.4 3H5.4V5H-5.4Z" fill="${GOLD}" stroke="${LINE}" stroke-width="0.8" stroke-linejoin="round"/><path d="M-1 5H1V8.4H-1Z" fill="#7a2430" stroke="${LINE}" stroke-width="0.7"/><circle cy="9.6" r="1.8" fill="${GOLD}" stroke="${LINE}" stroke-width="0.8"/></g>`,
  pentacles: `<circle r="9.2" fill="${GOLD}" stroke="${LINE}" stroke-width="1.2"/><path d="M${PENTAGRAM}Z" fill="none" stroke="${LINE}" stroke-width="1.1" stroke-linejoin="round"/>`,
};

export function emblem(suit: Suit, x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">${MARKS[suit]}</g>`;
}
