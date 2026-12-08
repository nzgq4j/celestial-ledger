// The 56 Minor Arcana: aces, pip cards 2–10 and four court cards per suit.
// Each suit has its own night scene:
//   Wands      amber mesas and a sinking sun over the grid
//   Cups       a moonlit sea of light under a teal sky
//   Swords     magenta rain over a city skyline
//   Pentacles  a green data constellation above a server field
import { emblem, pipLayout, pipScale, suitMark, SUIT_COLOR, type Suit } from './emblems.ts';
import {
  beast,
  C,
  card,
  chamfer,
  figure,
  grid,
  moon,
  mountains,
  n,
  network,
  pillar,
  rain,
  rays,
  ring,
  sky,
  skyline,
  stars,
  sunDisc,
  throne,
  waves,
  type Figure,
} from './lib.ts';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function seedFor(suit: Suit, rank: number): number {
  return { wands: 11, cups: 23, swords: 37, pentacles: 53 }[suit] * 100 + rank;
}

/** The suit's scene with its horizon at `horizon`. */
function scene(suit: Suit, horizon: number, seed: number): string {
  switch (suit) {
    case 'wands':
      return sky('dusk', horizon) + stars(seed, 26, 30, horizon - 60) + sunDisc(150, horizon - 34, 44) + mountains(horizon, seed, C.amber, 70) + grid(horizon, C.amber);
    case 'cups':
      return (
        sky('teal', horizon) +
        stars(seed, 30, 30, horizon - 40) +
        moon(222, 70, 16, C.ink) +
        skyline(horizon, seed, C.cyan, 34) +
        `<rect x="20" y="${n(horizon)}" width="260" height="${n(460 - horizon)}" fill="#041a22"/>` +
        waves(horizon + 10, C.cyan, 7)
      );
    case 'swords':
      return sky('storm', horizon) + skyline(horizon, seed, C.magenta, 110) + grid(horizon, C.magenta) + rain(seed, 70, C.magenta);
    case 'pentacles':
      return (
        sky('night', horizon) +
        network(seed, 16, 30, 40, 270, horizon - 50, C.green) +
        pillar(48, horizon + 8, 80, 26, C.green) +
        pillar(252, horizon + 8, 96, 26, C.green) +
        grid(horizon + 8, C.green)
      );
  }
}

/** Ace: one large emblem in rings of light. */
function ace(suit: Suit): string {
  const c = SUIT_COLOR[suit];
  const sc = { wands: 2.3, cups: 2.5, swords: 2.2, pentacles: 2.7 }[suit];
  return card({
    label: 'A',
    accent: c,
    body:
      scene(suit, 360, seedFor(suit, 0)) +
      `<circle cx="150" cy="200" r="104" fill="${C.bg}" opacity="0.6"/>` +
      rays(150, 200, 130, 36, c, 0.35) +
      ring(150, 200, 96, 96, c, 1.2) +
      `<circle cx="150" cy="200" r="88" fill="none" stroke="${c}" stroke-width="0.6" stroke-dasharray="3 5" opacity="0.8"/>` +
      ring(150, 312, 70, 12, c, 1) +
      emblem(suit, 150, suit === 'swords' ? 196 : 202, sc),
  });
}

/** Pip cards 2–10. */
function pips(suit: Suit, count: number): string {
  const s = pipScale(suit, count);
  const marks = pipLayout(count)
    .map(([x, y]) => emblem(suit, x, y, s))
    .join('');
  return card({
    label: ROMAN[count],
    accent: SUIT_COLOR[suit],
    body: scene(suit, 362, seedFor(suit, count)) + `<path d="${chamfer(40, 48, 220, 304, 14)}" fill="${C.bg}" opacity="0.55"/>` + marks,
  });
}

/* ---------- Court cards ---------- */

const TRIM: Record<Suit, [string, string, string, string]> = {
  // Page, Knight, Queen, King
  wands: [C.white, C.cyan, C.magenta, C.white],
  cups: [C.white, C.magenta, C.violet, C.amber],
  swords: [C.cyan, C.white, C.cyan, C.amber],
  pentacles: [C.amber, C.white, C.cyan, C.amber],
};

function court(suit: Suit, rank: 'page' | 'knight' | 'queen' | 'king'): string {
  const idx = { page: 0, knight: 1, queen: 2, king: 3 }[rank];
  const c = SUIT_COLOR[suit];
  const trim = TRIM[suit][idx];
  const ground = 446;
  let body = scene(suit, rank === 'knight' ? 318 : 300, seedFor(suit, 10 + idx));
  const es = { wands: 1.2, cups: 1.15, swords: 1.15, pentacles: 1.2 }[suit];

  if (rank === 'page') {
    const f: Figure = { x: 150, y: ground, h: 260, color: c, trim, robe: false, stride: 8, left: [108, 316], right: [196, 214] };
    body += figure(f) + emblem(suit, 202, suit === 'pentacles' ? 194 : 184, es);
  } else if (rank === 'knight') {
    const hs = 1.5;
    const hx = 140;
    body += beast('horse', hx, ground, hs, c, 1);
    const seatY = ground - 54 * hs;
    body += figure({ x: hx - 4, y: seatY + 6, h: 150, color: C.white, trim: c, pose: 'sit', head: 'helmet', left: [hx + 20, seatY - 18], right: [hx + 40, seatY - 70] });
    body += emblem(suit, hx + 44, seatY - 92, es * 0.92);
  } else if (rank === 'queen') {
    body += throne(150, ground, 260, c, trim);
    body += figure({ x: 150, y: ground, h: 260, color: c, trim, pose: 'sit', head: 'circlet', left: [112, 318], right: [196, 246] });
    body += emblem(suit, 202, suit === 'pentacles' ? 226 : 214, es);
  } else {
    body += throne(150, ground, 260, c, trim);
    body += figure({ x: 150, y: ground, h: 260, color: c, trim, pose: 'sit', head: 'crown', cape: trim, left: [112, 318], right: [196, 240] });
    body += emblem(suit, 202, suit === 'pentacles' ? 220 : 206, es);
  }
  return card({ label: '', accent: c, body, top: suitMark(suit, 150, 20) });
}

export function minors(): Record<string, string> {
  const out: Record<string, string> = {};
  const suits: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];
  for (const suit of suits) {
    out[`${suit}-0`] = ace(suit);
    for (let count = 2; count <= 10; count++) out[`${suit}-${count - 1}`] = pips(suit, count);
    out[`${suit}-10`] = court(suit, 'page');
    out[`${suit}-11`] = court(suit, 'knight');
    out[`${suit}-12`] = court(suit, 'queen');
    out[`${suit}-13`] = court(suit, 'king');
  }
  return out;
}
