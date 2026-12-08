// The 56 Minor Arcana: aces, pip cards 2–10 and four court cards per suit.
// Each suit has its own storybook scene:
//   Wands      a sunny meadow of wildflowers under warm hills
//   Cups       a lily pond in a garden on a bright day
//   Swords     breezy lilac hills under drifting clouds and wind
//   Pentacles  a cottage garden with a pumpkin patch at dawn
import { emblem, pipLayout, pipScale, suitMark, type Suit } from './emblems.ts';
import {
  band,
  beast,
  C,
  card,
  cat,
  cloud,
  COATS,
  cottage,
  ellipse,
  flowers,
  hills,
  n,
  rrect,
  sky,
  sparkle,
  sun,
  throne,
  tree,
  tufts,
  water,
  type Coat,
} from './lib.ts';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function seedFor(suit: Suit, rank: number): number {
  return { wands: 13, cups: 29, swords: 41, pentacles: 59 }[suit] * 100 + rank;
}

function pumpkins(y: number, seed: number): string {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const x = 34 + i * 38 + ((seed + i * 7) % 11);
    const yy = y + ((i * 13) % 3) * 12;
    const s = 0.8 + ((i * 5) % 3) * 0.15;
    out += ellipse(x, yy, 11 * s, 8 * s, '#e8a25a') + `<path d="M${n(x)} ${n(yy - 8 * s)} V${n(yy + 8 * s)} M${n(x - 5 * s)} ${n(yy - 7 * s)} Q${n(x - 7 * s)} ${n(yy)} ${n(x - 5 * s)} ${n(yy + 7 * s)} M${n(x + 5 * s)} ${n(yy - 7 * s)} Q${n(x + 7 * s)} ${n(yy)} ${n(x + 5 * s)} ${n(yy + 7 * s)}" stroke="${C.gingerDeep}" stroke-width="0.9" fill="none"/><path d="M${n(x)} ${n(yy - 8 * s)} q1 -4 4 -5" stroke="${C.sageDeep}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  return out;
}

function windLines(y: number): string {
  return `<path d="M36 ${y} q30 -8 52 0 q12 4 8 12 q-6 4 -10 -2 M190 ${y + 30} q30 -8 52 0 q12 4 8 12 q-6 4 -10 -2 M120 ${y + 58} q22 -6 40 0" stroke="${C.cream}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
}

/** The suit's scene with its horizon at `horizon`. */
function scene(suit: Suit, horizon: number, seed: number): string {
  switch (suit) {
    case 'wands':
      return sky('warm', horizon + 20) + sun(232, 66, 18) + hills(horizon - 10, '#f0d49a', seed, 18) + hills(horizon + 14, C.sage, seed + 1, 12) + tufts(seed, 40, horizon + 24, 456) + flowers(seed + 2, 26, horizon + 26, 452, [C.butter, C.rose, C.cream]);
    case 'cups':
      return (
        sky('day', horizon + 10) +
        cloud(70, 64, 0.9) +
        cloud(226, 92, 0.7) +
        hills(horizon, C.mint, seed, 10) +
        tree(250, horizon + 8, 0.55, C.sage) +
        water(horizon + 24, C.sky) +
        [60, 136, 220]
          .map((x, i) => ellipse(x, horizon + 60 + i * 26, 16, 5, C.sage) + `<circle cx="${x + 6}" cy="${horizon + 57 + i * 26}" r="3.2" fill="${C.blush}" stroke="${C.ink}" stroke-width="0.8"/>`)
          .join('')
      );
    case 'swords':
      return sky('storm', horizon + 10) + cloud(80, 70, 1, '#eeeaf4') + cloud(220, 110, 0.8, '#eeeaf4') + windLines(150) + hills(horizon - 6, C.lilac, seed, 22) + hills(horizon + 22, C.lilacDeep, seed + 1, 12) + tufts(seed, 30, horizon + 30, 456, '#6d5e8c');
    case 'pentacles':
      return sky('dawn', horizon + 10) + sun(64, 76, 16, false) + hills(horizon - 4, C.mint, seed, 12) + cottage(222, horizon + 6, 0.9) + tree(46, horizon + 10, 0.5, C.sageDeep, C.rose) + hills(horizon + 18, '#c8b48a', seed + 1, 8) + pumpkins(horizon + 46, seed);
  }
}

/** Ace: a paw reaches from a cloud holding one large emblem. */
function ace(suit: Suit): string {
  const sc = { wands: 2.2, cups: 2.4, swords: 2.1, pentacles: 2.6 }[suit];
  const ey = suit === 'swords' ? 196 : 200;
  const grip: [number, number] = suit === 'wands' ? [150, 236] : suit === 'swords' ? [150, 214] : suit === 'cups' ? [126, 214] : [118, 218];
  return card({
    label: 'A',
    body:
      scene(suit, 360, seedFor(suit, 0)) +
      `<circle cx="150" cy="200" r="98" fill="${C.cream}" opacity="0.6"/>` +
      [
        [70, 120],
        [232, 150],
        [96, 300],
        [214, 290],
        [150, 92],
      ]
        .map(([x, y]) => sparkle(x, y, 7, C.butter))
        .join('') +
      emblem(suit, 150, ey, sc) +
      band(`M58 300 Q${n((58 + grip[0]) / 2)} ${n(grip[1] + 40)} ${n(grip[0] - 6)} ${n(grip[1] + 4)}`, C.ginger, 14) +
      `<circle cx="${n(grip[0])}" cy="${n(grip[1])}" r="9" fill="${C.ginger}" stroke="${C.ink}" stroke-width="1.4"/><path d="M${n(grip[0] - 3)} ${n(grip[1] - 8)} v4 M${n(grip[0] + 2)} ${n(grip[1] - 8)} v4" stroke="${C.ink}" stroke-width="1"/>` +
      cloud(52, 304, 1.3),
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
    body: scene(suit, 362, seedFor(suit, count)) + `<path d="${rrect(40, 48, 220, 304, 18)}" fill="${C.cream}" opacity="0.55"/>` + marks,
  });
}

/* ---------- Court cards ---------- */

interface Look {
  coat: Coat;
  robe: string;
  trim: string;
}

const LOOKS: Record<Suit, [Look, Look, Look, Look]> = {
  // Page, Knight, Queen, King
  wands: [
    { coat: COATS.ginger, robe: C.sage, trim: C.butter },
    { coat: COATS.tabby, robe: C.rose, trim: C.butter },
    { coat: COATS.calico, robe: '#e9c46a', trim: C.rose },
    { coat: COATS.grey, robe: C.gingerDeep, trim: C.butter },
  ],
  cups: [
    { coat: COATS.cream, robe: C.sky, trim: C.rose },
    { coat: COATS.white, robe: C.skyDeep, trim: C.butter },
    { coat: COATS.grey, robe: C.blush, trim: C.sky },
    { coat: COATS.tuxedo, robe: C.skyDeep, trim: C.butter },
  ],
  swords: [
    { coat: COATS.blue, robe: C.lilac, trim: C.cream },
    { coat: COATS.black, robe: C.lilacDeep, trim: C.butter },
    { coat: COATS.white, robe: C.lilacDeep, trim: C.sky },
    { coat: COATS.tabby, robe: C.lilac, trim: C.butter },
  ],
  pentacles: [
    { coat: COATS.calico, robe: C.mint, trim: C.butter },
    { coat: COATS.ginger, robe: C.sageDeep, trim: C.butter },
    { coat: COATS.cream, robe: '#d9a066', trim: C.sage },
    { coat: COATS.black, robe: '#c9824a', trim: C.butter },
  ],
};

function court(suit: Suit, rank: 'page' | 'knight' | 'queen' | 'king'): string {
  const idx = { page: 0, knight: 1, queen: 2, king: 3 }[rank];
  const look = LOOKS[suit][idx];
  const ground = 446;
  let body = scene(suit, rank === 'knight' ? 318 : 300, seedFor(suit, 10 + idx));
  const es = { wands: 1.2, cups: 1.15, swords: 1.15, pentacles: 1.2 }[suit];

  if (rank === 'page') {
    body += cat({ x: 146, y: ground, h: 250, coat: look.coat, trim: look.robe, stride: 6, hat: 'beret', hatColor: look.trim, left: [104, 326], right: [196, 232], tail: -1 });
    body += emblem(suit, 202, suit === 'pentacles' ? 210 : 200, es);
  } else if (rank === 'knight') {
    const hs = 1.75;
    const hx = 132;
    body += beast('horse', hx, ground, hs, C.cream, 1);
    const seatY = ground - 50 * hs;
    body += cat({ x: hx - 4, y: seatY + 14, h: 170, coat: look.coat, robe: look.robe, trim: look.trim, pose: 'sit', hat: 'helmet', left: [hx + 30, seatY - 14], right: [hx + 52, seatY - 62], tail: -1 });
    body += emblem(suit, hx + 56, seatY - 84, es * 0.9);
  } else if (rank === 'queen') {
    body += throne(150, ground, 250, look.trim === C.rose ? C.blush : C.rose, C.butter);
    body += cat({ x: 150, y: ground, h: 250, coat: look.coat, robe: look.robe, trim: look.trim, pose: 'sit', hat: 'crown', eyes: 'closed', left: [114, 336], right: [196, 250] });
    body += emblem(suit, 204, suit === 'pentacles' ? 232 : 220, es);
  } else {
    body += throne(150, ground, 260, C.roseDeep, C.butter);
    body += cat({ x: 150, y: ground, h: 260, coat: look.coat, robe: look.robe, trim: look.trim, cloak: C.rose, pose: 'sit', hat: 'crown', left: [112, 336], right: [198, 244] });
    body += emblem(suit, 206, suit === 'pentacles' ? 224 : 212, es);
  }
  return card({ label: '', body, top: suitMark(suit, 150, 20) });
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
