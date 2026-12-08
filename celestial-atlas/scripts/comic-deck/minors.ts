// The 56 Minor Arcana: aces, pip cards 2–10 and four court cards per suit.
// Each suit has its own comic-book setting:
//   Wands      a desert at sunset with power bolts in the sky
//   Cups       a harbour by day with a lighthouse and a pier
//   Swords     city rooftops under a storm
//   Pentacles  a city skyline by day
import { emblem, pipLayout, pipScale, suitMark, SUIT_ACCENT, SUIT_COLOR, type Suit } from './emblems.ts';
import {
  bolt,
  burst,
  C,
  card,
  city,
  cloud,
  ground,
  halftone,
  HAIR,
  hero,
  horse,
  ink,
  mesas,
  n,
  rain,
  rooftops,
  saddle,
  sea,
  SKIN,
  sky,
  speedLines,
  sun,
  throne,
  type Hero,
} from './lib.ts';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function seedFor(suit: Suit, rank: number): number {
  return { wands: 11, cups: 23, swords: 37, pentacles: 53 }[suit] * 100 + rank;
}

function lighthouse(x: number, base: number, h: number): string {
  let bands = '';
  for (let i = 1; i < 4; i += 2) {
    const y0 = base - h + (i * h) / 4;
    bands += `<rect x="${n(x - 9 + (i * 2) / 4)}" y="${n(y0)}" width="${n(18 - (i * 4) / 4)}" height="${n(h / 4)}" fill="${C.red}"/>`;
  }
  return `<path d="M${n(x - 10)} ${n(base)} L${n(x - 7)} ${n(base - h)} H${n(x + 7)} L${n(x + 10)} ${n(base)} Z" fill="${C.white}" ${ink()}/>${bands}<path d="M${n(x - 10)} ${n(base)} L${n(x - 7)} ${n(base - h)} H${n(x + 7)} L${n(x + 10)} ${n(base)} Z" fill="none" ${ink()}/><rect x="${n(x - 8)}" y="${n(base - h - 12)}" width="16" height="12" fill="${C.yellow}" ${ink(1.8)}/><path d="M${n(x - 10)} ${n(base - h - 12)} L${n(x)} ${n(base - h - 22)} L${n(x + 10)} ${n(base - h - 12)} Z" fill="${C.red}" ${ink(1.8)}/>`;
}

/** The suit's setting with its horizon at `horizon`. */
export function scene(suit: Suit, horizon: number, seed: number): string {
  switch (suit) {
    case 'wands':
      return sky('sunset', horizon) + sun(216, horizon - 70, 22) + bolt(64, 40, 0.55, C.yellow) + mesas(horizon, seed) + ground(horizon, C.tan, C.brown);
    case 'cups':
      return (
        sky('day', horizon) +
        cloud(70, 70, 0.9) +
        cloud(226, 110, 0.7) +
        city(horizon, seed, 30, [C.cream, C.pink, C.tan]) +
        sea(horizon) +
        lighthouse(254, horizon + 10, 80) +
        `<rect x="20" y="${n(horizon + 26)}" width="70" height="8" fill="${C.brown}" ${ink(1.8)}/><path d="M34 ${n(horizon + 34)} V${n(horizon + 56)} M70 ${n(horizon + 34)} V${n(horizon + 56)}" ${ink(3)}/>`
      );
    case 'swords':
      return sky('storm', horizon) + bolt(220, 24, 0.9, C.yellow) + rooftops(horizon + 10, seed) + rain(seed, 60) + ground(horizon + 10, '#2a2240', C.black);
    case 'pentacles':
      return sky('day', horizon) + cloud(80, 64, 0.8) + city(horizon, seed, 140) + ground(horizon, C.grey, C.black);
  }
}

/** A gloved fist rising from below, gripping at (x, y). */
function fist(x: number, y: number, glove: string, cuff: string): string {
  return `<path d="M${n(x - 18)} 470 L${n(x - 16)} ${n(y + 12)} H${n(x + 16)} L${n(x + 18)} 470 Z" fill="${glove}" ${ink()}/>
<rect x="${n(x - 20)}" y="${n(y + 34)}" width="40" height="14" fill="${cuff}" ${ink()}/>
<rect x="${n(x - 24)}" y="${n(y - 18)}" width="48" height="36" rx="10" fill="${glove}" ${ink()}/>
<path d="M${n(x - 12)} ${n(y - 17)} V${n(y + 2)} M${n(x)} ${n(y - 17)} V${n(y + 2)} M${n(x + 12)} ${n(y - 17)} V${n(y + 2)}" ${ink(1.6)}/>
<path d="M${n(x - 24)} ${n(y + 4)} Q${n(x - 4)} ${n(y - 2)} ${n(x + 14)} ${n(y + 8)} Q${n(x + 10)} ${n(y + 16)} ${n(x - 22)} ${n(y + 14)} Z" fill="${glove}" ${ink(1.8)}/>
<rect x="${n(x - 24)}" y="${n(y - 18)}" width="48" height="36" rx="10" fill="${halftone(C.black, 5, 1)}" opacity="0.18"/>`;
}

/** Ace: a gloved fist raises the emblem through a starburst. */
function ace(suit: Suit): string {
  const [ey, fy, sc] = { wands: [190, 230, 2.4], cups: [184, 236, 2.3], swords: [176, 230, 2.3], pentacles: [180, 238, 2.6] }[suit];
  return card({
    label: 'A',
    body:
      scene(suit, 370, seedFor(suit, 0)) +
      speedLines(150, 200, 70, 40, C.cream, 0.6, 2.4) +
      burst(150, 198, 116, 80, 18, C.red, 2.6, 0.25, 7) +
      burst(150, 198, 86, 60, 14, C.yellow, 2.4, 0.2, 8) +
      emblem(suit, 150, ey, sc) +
      fist(150, fy, SUIT_COLOR[suit], SUIT_ACCENT[suit]),
  });
}

/** Pip cards 2–10: the emblems on an inset comic panel. */
function pips(suit: Suit, count: number): string {
  const s = pipScale(suit, count);
  const marks = pipLayout(count)
    .map(([x, y]) => emblem(suit, x, y, s))
    .join('');
  return card({
    label: ROMAN[count],
    body:
      scene(suit, 372, seedFor(suit, count)) +
      `<rect x="40" y="56" width="220" height="326" fill="${C.cream}" opacity="0.86" ${ink(2.6)}/><rect x="40" y="56" width="220" height="326" fill="${halftone(C.yellow, 7, 1.4)}" opacity="0.5"/>` +
      marks,
  });
}

/* ---------- Court cards ---------- */

interface CourtLook {
  skin: string;
  hair: string;
  female: boolean;
  mask: boolean;
}

const LOOKS: Record<Suit, [CourtLook, CourtLook, CourtLook, CourtLook]> = {
  // Page, Knight, Queen, King
  wands: [
    { skin: SKIN[1], hair: HAIR[5], female: false, mask: true },
    { skin: SKIN[2], hair: HAIR[0], female: false, mask: true },
    { skin: SKIN[0], hair: HAIR[5], female: true, mask: false },
    { skin: SKIN[3], hair: HAIR[4], female: false, mask: false },
  ],
  cups: [
    { skin: SKIN[0], hair: HAIR[2], female: true, mask: true },
    { skin: SKIN[3], hair: HAIR[3], female: false, mask: true },
    { skin: SKIN[2], hair: HAIR[3], female: true, mask: false },
    { skin: SKIN[1], hair: HAIR[4], female: false, mask: false },
  ],
  swords: [
    { skin: SKIN[2], hair: HAIR[3], female: false, mask: true },
    { skin: SKIN[0], hair: HAIR[1], female: true, mask: true },
    { skin: SKIN[3], hair: HAIR[0], female: true, mask: false },
    { skin: SKIN[0], hair: HAIR[4], female: false, mask: false },
  ],
  pentacles: [
    { skin: SKIN[3], hair: HAIR[3], female: true, mask: true },
    { skin: SKIN[1], hair: HAIR[0], female: false, mask: true },
    { skin: SKIN[1], hair: HAIR[1], female: true, mask: false },
    { skin: SKIN[2], hair: HAIR[4], female: false, mask: false },
  ],
};

const MARK: Record<Suit, Hero['mark']> = { wands: 'bolt', cups: 'heart', swords: 'diamond', pentacles: 'star' };

function court(suit: Suit, rank: 'page' | 'knight' | 'queen' | 'king'): string {
  const idx = { page: 0, knight: 1, queen: 2, king: 3 }[rank];
  const look = LOOKS[suit][idx];
  const color = SUIT_COLOR[suit];
  const accent = SUIT_ACCENT[suit];
  const ground = 448;
  let body = scene(suit, rank === 'knight' ? 330 : 318, seedFor(suit, 10 + idx));
  const es = { wands: 1.15, cups: 1.1, swords: 1.1, pentacles: 1.15 }[suit];
  const base: Omit<Hero, 'x' | 'y' | 'h'> = {
    suit: color,
    accent,
    skin: look.skin,
    hair: look.hair,
    mask: look.mask,
    mark: MARK[suit],
    markColor: suit === 'pentacles' ? C.red : suit === 'swords' ? C.yellow : C.red,
    long: look.female,
  };

  if (rank === 'page') {
    body += hero({ ...base, x: 146, y: ground, h: 290, dress: look.female ? 'skirt' : 'none', dressColor: accent, cape: C.blue, head: 'cap', headColor: accent, left: [100, 322], right: [196, 196], stride: 8 });
    body += emblem(suit, 200, suit === 'pentacles' ? 176 : 166, es);
  } else if (rank === 'knight') {
    const hs = 1.55;
    const hx = 134;
    body += horse(hx, ground, hs, suit === 'swords' ? C.steel : C.white, suit === 'cups' ? C.sky : C.brown, 1) + saddle(hx, ground, hs, C.red, 1);
    const seat = ground - 60 * hs;
    body += hero({ ...base, x: hx - 6, y: seat + 30, h: 170, pose: 'sit', head: 'helmet', headColor: accent, cape: C.red, left: [hx + 40, seat - 36], right: [hx + 50, seat - 82] });
    body += emblem(suit, hx + 56, seat - 104, es * 0.9);
  } else if (rank === 'queen') {
    body += throne(150, ground, 280, C.navy, accent);
    body += hero({ ...base, x: 150, y: ground, h: 280, pose: 'sit', dress: 'gown', dressColor: color, head: 'circlet', headColor: accent, mask: false, left: [110, 338], right: [200, 248] });
    body += emblem(suit, 206, suit === 'pentacles' ? 226 : 216, es);
  } else {
    body += throne(150, ground, 280, C.redDeep, C.yellow);
    body += hero({ ...base, x: 150, y: ground, h: 280, pose: 'sit', head: 'crown', cape: C.red, beard: true, mask: false, left: [108, 336], right: [200, 244] });
    body += emblem(suit, 206, suit === 'pentacles' ? 222 : 210, es);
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
