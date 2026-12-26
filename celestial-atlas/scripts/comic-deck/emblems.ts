// The four suit emblems for the court cards' caption box, in flat colour with
// a bold ink line, centred on (0, 0) in a box about 20 × 19 units.
//   Wands      a wooden power rod with a starburst tip
//   Cups       a two-handled trophy cup with a star
//   Swords     a steel sword with a golden guard and a red grip
//   Pentacles  a gold medallion with a red star
import { n, type Suit } from '../deck-kit/painted-frame.ts';

/** A closed star path with `points` tips, the first pointing up. */
export function star(cx: number, cy: number, outer: number, inner: number, points: number): string {
  const p: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    p.push(`${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`);
  }
  return `M${p.join('L')}Z`;
}

const GOLD = '#f2a91b';
const RED = '#e2231a';
const WHITE = '#ffffff';

const MARKS: Record<Suit, { turn: number; shapes: string }> = {
  wands: {
    turn: 32,
    shapes: `<path d="M-2 -4H2L1.6 11H-1.6Z" fill="#a5642c"/><path d="${star(0, -4.8, 7.6, 2.7, 7)}" fill="${WHITE}" stroke-width="1.1"/>`,
  },
  cups: {
    turn: 0,
    shapes: `<path d="M-5.4 -6.6H-9.2C-9.2 -2.6 -7.4 -0.6 -4 -0.2M5.4 -6.6H9.2C9.2 -2.6 7.4 -0.6 4 -0.2" fill="none"/><path d="M-6 -8.6H6C6 -2.4 4.4 1.6 1.3 2.8V5.6H4.6V8.8H-4.6V5.6H-1.3V2.8C-4.4 1.6 -6 -2.4 -6 -8.6Z" fill="${WHITE}"/><path d="${star(0, -3.8, 3.1, 1.3, 5)}" fill="${RED}" stroke="none"/>`,
  },
  swords: {
    turn: 38,
    shapes: `<path d="M-1.8 3.4V-8L0 -11L1.8 -8V3.4Z" fill="${WHITE}"/><path d="M-1.2 4.8H1.2V9.8H-1.2Z" fill="${RED}"/><path d="M-5.4 3H5.4V5.2H-5.4Z" fill="${GOLD}"/>`,
  },
  pentacles: {
    turn: 0,
    shapes: `<circle r="9" fill="${WHITE}"/><path d="${star(0, 0.4, 6.8, 2.7, 5)}" fill="${RED}"/>`,
  },
};

export function emblem(suit: Suit, x: number, y: number, ink: string): string {
  const { turn, shapes } = MARKS[suit];
  return `<g transform="translate(${x} ${y}) rotate(${turn})" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>`;
}
