// The four suit emblems for the court cards' cartouche, drawn centred on
// (0, 0) in a box about 20 × 19 units, with heavy outlines so they still read
// when a card is shown small.
//   Wands      an olive-wood staff with leaves
//   Cups       a blue-and-white faience goblet
//   Swords     a sword with a brass hilt
//   Pentacles  a gold coin with a five-pointed star
export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

const star = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 2.4 : 6;
  return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
}).join(' ');

const leaf = (x: number, y: number, turn: number, fill: string): string =>
  `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0Q3.4 -2.9 7 0Q3.4 2.9 0 0Z" fill="${fill}" stroke="#33421a" stroke-width="0.6"/>`;

const MARKS: Record<Suit, string> = {
  wands: `<g transform="rotate(28)"><path d="M-1.3 9.5L-1 -7H1L1.5 9.5Z" fill="#a8642c" stroke="#5a3214" stroke-width="0.8"/>${leaf(0.6, -2, -38, '#7f9a3a')}${leaf(-0.6, 1.5, -142, '#64802c')}${leaf(0, -5.5, -90, '#7f9a3a')}${leaf(0.8, 4, -30, '#64802c')}</g>`,
  cups: `<path d="M-7 -8.5H7C7 -1.5 4 1.6 1.3 2.3V5.8C3.6 6.2 5 7.2 5.2 8.8H-5.2C-5 7.2 -3.6 6.2 -1.3 5.8V2.3C-4 1.6 -7 -1.5 -7 -8.5Z" fill="#fdfaf2" stroke="#1f4f86" stroke-width="1.2" stroke-linejoin="round"/><path d="M-6.9 -7.4H6.9" stroke="#d9a441" stroke-width="2"/><path d="M-5.6 -3.4Q-2.8 -5.6 0 -3.4T5.6 -3.4M-4 -0.6Q0 1.6 4 -0.6" stroke="#2f6cae" stroke-width="1.3" fill="none"/>`,
  swords: `<g transform="rotate(35)"><path d="M-1.7 3.6V-8L0 -11L1.7 -8V3.6Z" fill="#cfd8e8" stroke="#3c4468" stroke-width="0.9" stroke-linejoin="round"/><path d="M-5.4 3.2H5.4V5.2H-5.4Z" fill="#d9a441" stroke="#7a4e14" stroke-width="0.7"/><path d="M-1 5.2H1V8.4H-1Z" fill="#5b4a94"/><circle cy="9.6" r="1.7" fill="#d9a441" stroke="#7a4e14" stroke-width="0.7"/></g>`,
  pentacles: `<circle r="9" fill="#f2c14e" stroke="#8a5a1c" stroke-width="1.2"/><circle r="7.2" fill="none" stroke="#b67d22" stroke-width="0.6"/><polygon points="${star}" fill="#fdeeb8" stroke="#8a5a1c" stroke-width="0.9" stroke-linejoin="round"/>`,
};

export function emblem(suit: Suit, x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">${MARKS[suit]}</g>`;
}
