// The 56 Minor Arcana: aces, pip cards 2–10 and the four court cards per suit.
// Each suit has its own Provençal landscape:
//   Wands      olive grove under the Alpilles, golden light
//   Cups       the sea at a perched coastal village
//   Swords     a lavender plateau in the mistral, bending cypresses
//   Pentacles  sunflower fields around a mas
import { emblem, pipLayout, pipScale, suitMark, SUIT_THEME, type Suit } from './emblems.ts';
import { chair, figure, horse, saddle, throne, type Figure } from './figures.ts';
import {
  alpilles,
  C,
  card,
  cloud,
  cypress,
  grass,
  hills,
  lavenderField,
  mas,
  n,
  oliveTree,
  rays,
  ribbon,
  sea,
  sky,
  sunflowerField,
  village,
  wind,
  wreath,
  cicada,
  SKIN,
  HAIR,
} from './lib.ts';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** The suit's landscape with its horizon at `horizon`. */
function landscape(suit: Suit, horizon: number, seed: number): string {
  switch (suit) {
    case 'wands':
      return (
        sky('warm', horizon + 30) +
        alpilles(horizon - 14, seed) +
        hills(horizon + 4, '#b9b47a', seed + 1, 10) +
        grass(horizon + 18, '#a3a066') +
        oliveTree(52, horizon + 40, 0.55, seed) +
        oliveTree(250, horizon + 46, 0.62, seed + 2) +
        oliveTree(200, horizon + 22, 0.34, seed + 3) +
        hills(horizon + 62, '#8f9256', seed + 4, 8)
      );
    case 'cups':
      return (
        sky('day', horizon + 10) +
        cloud(70, 60, 0.8, C.white, 0.7) +
        sea(horizon) +
        hills(horizon + 6, '#c7b58c', seed, 16, horizon + 40) +
        village(238, horizon - 2, 0.55) +
        hills(horizon + 70, '#d9c79c', seed + 1, 10) +
        `<path d="M20 ${n(horizon + 82)} H280" stroke="${C.stoneShade}" stroke-width="1"/>`
      );
    case 'swords':
      return (
        sky('mistral', horizon + 20) +
        wind(40, 60, 0.9) +
        wind(180, 90, 0.7) +
        alpilles(horizon - 6, seed, '#bdb7d0', '#a49cbd') +
        lavenderField(horizon + 12, 460, 11) +
        `<g transform="rotate(8 60 ${n(horizon + 30)})">${cypress(60, horizon + 30, 90)}</g>` +
        `<g transform="rotate(8 248 ${n(horizon + 36)})">${cypress(248, horizon + 36, 104)}</g>`
      );
    case 'pentacles':
      return (
        sky('warm', horizon + 20) +
        hills(horizon - 4, '#c4b98a', seed, 10) +
        mas(214, horizon + 12, 0.5) +
        sunflowerField(horizon + 12, seed + 7)
      );
  }
}

function seedFor(suit: Suit, rank: number): number {
  return { wands: 11, cups: 23, swords: 37, pentacles: 53 }[suit] * 100 + rank;
}

/** Ace: one large emblem in an olive wreath, with rays. */
function ace(suit: Suit): string {
  const seed = seedFor(suit, 0);
  const sc = { wands: 2.3, cups: 2.4, swords: 2.2, pentacles: 2.6 }[suit];
  return card({
    label: '',
    body:
      landscape(suit, 352, seed) +
      `<circle cx="150" cy="196" r="92" fill="${C.linen}" opacity="0.55"/>` +
      rays(150, 196, 150, 24, C.sunPale, 0.45) +
      wreath(150, 196, 84) +
      emblem(suit, 150, suit === 'swords' ? 196 : 200, sc) +
      ribbon(108, 192, 300) +
      cicada(150, 340, 0.9),
  });
}

/** Pip cards 2–10. */
function pips(suit: Suit, count: number): string {
  const seed = seedFor(suit, count);
  const s = pipScale(suit, count);
  const marks = pipLayout(count)
    .map(([x, y]) => emblem(suit, x, y, s))
    .join('');
  return card({
    label: ROMAN[count],
    body: landscape(suit, 350, seed) + `<rect x="34" y="52" width="232" height="292" rx="14" fill="${C.linen}" opacity="0.35"/>` + marks,
  });
}

/* ---------- Court cards ---------- */

interface CourtLook {
  skin: string;
  hair: string;
  female: boolean;
}

const COURT_LOOKS: Record<Suit, [CourtLook, CourtLook, CourtLook, CourtLook]> = {
  // Page, Knight, Queen, King
  wands: [
    { skin: SKIN[1], hair: HAIR[1], female: false },
    { skin: SKIN[2], hair: HAIR[0], female: false },
    { skin: SKIN[0], hair: HAIR[2], female: true },
    { skin: SKIN[3], hair: HAIR[4], female: false },
  ],
  cups: [
    { skin: SKIN[0], hair: HAIR[0], female: true },
    { skin: SKIN[3], hair: HAIR[3], female: false },
    { skin: SKIN[2], hair: HAIR[3], female: true },
    { skin: SKIN[1], hair: HAIR[4], female: false },
  ],
  swords: [
    { skin: SKIN[2], hair: HAIR[3], female: false },
    { skin: SKIN[0], hair: HAIR[1], female: false },
    { skin: SKIN[3], hair: HAIR[3], female: true },
    { skin: SKIN[0], hair: HAIR[4], female: false },
  ],
  pentacles: [
    { skin: SKIN[3], hair: HAIR[3], female: true },
    { skin: SKIN[1], hair: HAIR[0], female: false },
    { skin: SKIN[1], hair: HAIR[1], female: true },
    { skin: SKIN[2], hair: HAIR[4], female: false },
  ],
};

function court(suit: Suit, rank: 'page' | 'knight' | 'queen' | 'king'): string {
  const seed = seedFor(suit, { page: 10, knight: 11, queen: 12, king: 13 }[rank]);
  const t = SUIT_THEME[suit];
  const look = COURT_LOOKS[suit][{ page: 0, knight: 1, queen: 2, king: 3 }[rank]];
  const horizon = rank === 'knight' ? 318 : 300;
  let body = landscape(suit, horizon, seed);
  const ground = 446;
  const es = { wands: 1.25, cups: 1.15, swords: 1.15, pentacles: 1.2 }[suit];
  const base: Omit<Figure, 'x' | 'y' | 'h'> = {
    kind: look.female ? 'f' : 'm',
    skin: look.skin,
    hair: look.hair,
    dress: t.dress,
    over: t.over,
    shawl: look.female ? t.shawl : undefined,
    sash: look.female ? undefined : C.terracotta,
    trousers: '#4a3e36',
  };

  if (rank === 'page') {
    const f: Figure = { ...base, x: 150, y: ground, h: 250, hat: look.female ? 'arles' : 'straw', left: [104, 300], right: [196, 214] };
    body += figure(f) + emblem(suit, 200, suit === 'pentacles' ? 196 : 186, es);
  } else if (rank === 'knight') {
    const hs = 1.3;
    const hx = 136;
    const backY = ground - 64 * hs;
    body += horse(hx, ground, hs, suit === 'swords' ? '#e8e4ee' : '#efeae0', suit === 'cups' ? '#b9c3d6' : '#cfc8ba');
    body += saddle(hx - 4, ground, hs, t.dress);
    const f: Figure = {
      ...base,
      kind: 'f',
      x: hx - 4,
      y: backY + 14,
      h: 150,
      pose: 'sit',
      dress: t.dress,
      shawl: undefined,
      over: undefined,
      sash: C.terracotta,
      hat: suit === 'swords' ? 'helmet' : 'felt',
      left: [hx - 30, backY - 20],
      right: [hx + 36, backY - 78],
      float: true,
    };
    body += figure(f);
    body += `<rect x="${n(hx - 4)}" y="${n(backY + 6)}" width="9" height="36" rx="4" fill="#4a3e36"/><ellipse cx="${n(hx + 2)}" cy="${n(backY + 42)}" rx="7" ry="3.5" fill="#3a2a22"/>`;
    body += emblem(suit, hx + 40, backY - 96, es * 0.92);
  } else if (rank === 'queen') {
    body += chair(150, ground, 250, '#8a5a34');
    const f: Figure = { ...base, x: 150, y: ground, h: 250, pose: 'sit', hat: 'arles', left: [112, 318], right: [196, 244] };
    body += figure(f) + emblem(suit, 202, suit === 'pentacles' ? 228 : 214, es);
  } else {
    body += throne(150, ground, 250, C.stone, t.accent);
    const f: Figure = {
      ...base,
      kind: 'm',
      x: 150,
      y: ground,
      h: 250,
      pose: 'sit',
      hat: 'crown',
      cape: suit === 'cups' ? '#6f2f3a' : '#7a2e2a',
      dress: t.dress,
      left: [114, 318],
      right: [196, 236],
    };
    body += figure(f) + emblem(suit, 202, suit === 'pentacles' ? 220 : 206, es);
  }

  // Courts carry the suit's emblem at the top instead of a number.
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
