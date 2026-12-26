// The four suit emblems for the court cards' plaque, drawn centred on (0, 0)
// in a box about 20 × 19 units, with heavy outlines so they still read when a
// card is shown small.
//   Wands      a feather toy
//   Cups       a rose-painted teacup
//   Swords     a sword with a ball of yarn for a pommel
//   Pentacles  a gold coin with a paw print
import type { Suit } from '../deck-kit/painted-frame.ts';

/** A paw print pointing up at (0, 0), about 10 units across at scale 1. */
export const paw = (fill: string): string =>
  `<g fill="${fill}"><path d="M0 -0.8C2.2 -0.8 4 1.6 4 3.2C4 5 2 4.6 0 4.6S-4 5 -4 3.2C-4 1.6 -2.2 -0.8 0 -0.8Z"/><ellipse cx="-4.2" cy="-1.2" rx="1.25" ry="1.7" transform="rotate(-24 -4.2 -1.2)"/><ellipse cx="-1.6" cy="-3.6" rx="1.3" ry="1.9" transform="rotate(-8 -1.6 -3.6)"/><ellipse cx="1.6" cy="-3.6" rx="1.3" ry="1.9" transform="rotate(8 1.6 -3.6)"/><ellipse cx="4.2" cy="-1.2" rx="1.25" ry="1.7" transform="rotate(24 4.2 -1.2)"/></g>`;

const feather = (turn: number, fill: string): string =>
  `<path transform="translate(0 -1) rotate(${turn})" d="M0 0Q-3.2 -4.6 0 -9.6Q3.2 -4.6 0 0Z" fill="${fill}" stroke="#7a2c14" stroke-width="0.7"/>`;

const MARKS: Record<Suit, string> = {
  wands: `<g transform="translate(1 1) rotate(24)"><path d="M-0.9 9.5V-1H0.9V9.5Z" fill="#a8642c" stroke="#5a3214" stroke-width="0.8"/>${feather(-46, '#f0a03c')}${feather(46, '#f0a03c')}${feather(0, '#d8482c')}<path d="M-1.8 -1.2H1.8V0.8H-1.8Z" fill="#c23a52"/></g>`,
  cups: `<path d="M5.6 -4.6C10.6 -5.6 10.8 1.6 4.4 2.2" fill="none" stroke="#8c4a50" stroke-width="1.5"/><path d="M-7.6 -6.6H6.4C6.4 0.4 4 4.4 1.6 5H-2.8C-5.2 4.4 -7.6 0.4 -7.6 -6.6Z" fill="#fffaf2" stroke="#8c4a50" stroke-width="1.2" stroke-linejoin="round"/><path d="M-7.4 -5.6H6.2" stroke="#d9a441" stroke-width="1.6"/><ellipse cx="-0.6" cy="7" rx="8.6" ry="1.9" fill="#fffaf2" stroke="#8c4a50" stroke-width="1.1"/><circle cx="-0.6" cy="-0.8" r="2.4" fill="#d9727c"/><circle cx="-0.6" cy="-0.8" r="1" fill="#b04a58"/><path d="M-4.8 0.6Q-3.8 -1.4 -2.8 0.4M1.6 0.4Q2.6 -1.4 3.6 0.6" stroke="#6b8a4a" stroke-width="1.2" fill="none"/>`,
  swords: `<g transform="rotate(35)"><path d="M-1.7 2.2V-8.6L0 -11.4L1.7 -8.6V2.2Z" fill="#d5dce8" stroke="#3c4468" stroke-width="0.9" stroke-linejoin="round"/><path d="M-5 1.8H5V3.7H-5Z" fill="#d9a441" stroke="#7a4e14" stroke-width="0.7"/><circle cy="7.2" r="3.9" fill="#8a5fb4" stroke="#4a2f6e" stroke-width="0.9"/><path d="M-3 5.6Q0 8 3 8.4M-3.4 7.6Q-0.6 10 1.8 10M-1.4 4Q1.6 5.4 3.4 6.2" stroke="#e0ccf2" stroke-width="0.7" fill="none"/></g>`,
  pentacles: `<circle r="9" fill="#f2c14e" stroke="#8a5a1c" stroke-width="1.2"/><circle r="7.3" fill="none" stroke="#b67d22" stroke-width="0.6"/><g transform="translate(0 0.2)">${paw('#8a5a1c')}</g>`,
};

export function emblem(suit: Suit, x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">${MARKS[suit]}</g>`;
}
