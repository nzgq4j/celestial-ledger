// The four suit emblems for the court cards' readout, drawn as neon tubes
// centred on (0, 0) in a box about 20 × 19 units.
//   Wands      a staff that splays into glowing fibres
//   Cups       a holographic chalice
//   Swords     a light-blade
//   Pentacles  a microchip coin with a five-pointed star
import type { Suit } from '../deck-kit/painted-frame.ts';

/** The points of a five-pointed star drawn in one line, as on a pentacle. */
const PENTAGRAM = [0, 2, 4, 1, 3]
  .map((i) => (i * 2 * Math.PI) / 5 - Math.PI / 2)
  .map((a) => `${(Math.cos(a) * 6.4).toFixed(2)} ${(Math.sin(a) * 6.4).toFixed(2)}`)
  .join('L');

/** Line art only, so one path can be drawn as both the glow and the tube. */
const MARKS: Record<Suit, { turn: number; line: string }> = {
  wands: { turn: 24, line: 'M0 9.8V-10M0 1Q-0.6 -5.4 -4.6 -7.8M0 1Q0.6 -5.4 4.6 -7.8' },
  cups: { turn: 0, line: 'M-7 -8.4H7C7 -2.2 4.4 1.2 0 1.6C-4.4 1.2 -7 -2.2 -7 -8.4ZM0 1.6V8.4M-5 8.4H5M-3 -4.8H3' },
  swords: { turn: 35, line: 'M-1.7 3.4V-8.2L0 -10.8L1.7 -8.2V3.4M-5.4 3.4H5.4M0 3.4V9.8' },
  pentacles: { turn: 0, line: `M0 -9.2A9.2 9.2 0 1 1 0 9.2A9.2 9.2 0 1 1 0 -9.2ZM${PENTAGRAM}Z` },
};

export function emblem(suit: Suit, x: number, y: number, glow: string, tube: string): string {
  const { turn, line } = MARKS[suit];
  return `<g transform="translate(${x} ${y}) rotate(${turn})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${line}" stroke="${glow}" stroke-opacity="0.35" stroke-width="3.6"/><path d="${line}" stroke="${tube}" stroke-width="1.5"/></g>`;
}
