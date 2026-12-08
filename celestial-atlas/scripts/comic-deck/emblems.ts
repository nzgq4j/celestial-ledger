// The four Silver Age suit emblems, drawn centred on (x, y) at scale s.
//   Wands      power staffs crackling with energy at the tip
//   Cups       golden trophy cups with a red band and a star
//   Swords     bold steel blades with red and gold hilts
//   Pentacles  gold medals stamped with a red five-pointed star
import { burst, C, INK, n, poly, star5 } from './lib.ts';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

/** Main costume colour per suit, used by court heroes. */
export const SUIT_COLOR: Record<Suit, string> = { wands: C.red, cups: C.sky, swords: C.purple, pentacles: C.green };
export const SUIT_ACCENT: Record<Suit, string> = { wands: C.yellow, cups: C.yellow, swords: C.steel, pentacles: C.gold };

const ink = (w: number) => `stroke="${C.black}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;

export function emblem(suit: Suit, x: number, y: number, s: number, rot = 0): string {
  const body = { wands, cups, swords, pentacles }[suit](s);
  return `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''}">${body}</g>`;
}

/** Emblem heights at scale 1, for laying out pips. */
export const EMBLEM_H: Record<Suit, number> = { wands: 66, cups: 46, swords: 66, pentacles: 40 };

function wands(s: number): string {
  const h = 26 * s;
  const w = 3.6 * s;
  return `<rect x="${n(-w)}" y="${n(-h)}" width="${n(w * 2)}" height="${n(h * 2 + 6 * s)}" rx="${n(w)}" fill="${C.brown}" ${ink(1.8 * Math.min(1, s) + 0.4)}/>
<rect x="${n(-w - 1 * s)}" y="${n(-h * 0.2)}" width="${n(w * 2 + 2 * s)}" height="${n(4 * s)}" fill="${C.red}" ${ink(1.2)}/>
<rect x="${n(-w - 1 * s)}" y="${n(h * 0.5)}" width="${n(w * 2 + 2 * s)}" height="${n(4 * s)}" fill="${C.red}" ${ink(1.2)}/>
${burst(0, -h - 6 * s, 12 * s, 6 * s, 8, C.yellow, 1.6, 0.35, 4)}
<circle cx="0" cy="${n(-h - 6 * s)}" r="${n(4.5 * s)}" fill="${C.white}" ${ink(1.4)}/>
<path d="M${n(-8 * s)} ${n(-h + 4 * s)} l${n(-5 * s)} ${n(4 * s)} l${n(3 * s)} ${n(1 * s)} l${n(-4 * s)} ${n(5 * s)} M${n(8 * s)} ${n(-h + 2 * s)} l${n(5 * s)} ${n(4 * s)} l${n(-3 * s)} ${n(1 * s)} l${n(4 * s)} ${n(5 * s)}" fill="none" stroke="${C.sky}" stroke-width="${n(1.6 * s)}" stroke-linecap="round"/>`;
}

function cups(s: number): string {
  const bw = 15 * s;
  const top = -22 * s;
  const bowl = `M${n(-bw)} ${n(top)} H${n(bw)} C${n(bw)} ${n(top + 16 * s)} ${n(bw * 0.5)} ${n(top + 22 * s)} 0 ${n(top + 22 * s)} C${n(-bw * 0.5)} ${n(top + 22 * s)} ${n(-bw)} ${n(top + 16 * s)} ${n(-bw)} ${n(top)} Z`;
  const handles = `M${n(-bw + 1 * s)} ${n(top + 3 * s)} q${n(-9 * s)} ${n(1 * s)} ${n(-7 * s)} ${n(9 * s)} q${n(1 * s)} ${n(4 * s)} ${n(6 * s)} ${n(4 * s)} M${n(bw - 1 * s)} ${n(top + 3 * s)} q${n(9 * s)} ${n(1 * s)} ${n(7 * s)} ${n(9 * s)} q${n(-1 * s)} ${n(4 * s)} ${n(-6 * s)} ${n(4 * s)}`;
  return `<path d="${handles}" fill="none" stroke="${C.black}" stroke-width="${n(3.4 * s + 2)}" stroke-linecap="round"/><path d="${handles}" fill="none" stroke="${C.gold}" stroke-width="${n(3.4 * s)}" stroke-linecap="round"/>
<path d="${bowl}" fill="${C.gold}" ${ink(INK)}/>
<path d="M${n(-bw + 0.8 * s)} ${n(top + 5 * s)} H${n(bw - 0.8 * s)}" stroke="${C.red}" stroke-width="${n(3.4 * s)}"/>
<ellipse cx="${n(-bw * 0.45)}" cy="${n(top + 11 * s)}" rx="${n(2.4 * s)}" ry="${n(5 * s)}" fill="${C.yellow}"/>
${star5(bw * 0.15, top + 12 * s, 4.4 * s, C.red, 1)}
<ellipse cx="0" cy="${n(top)}" rx="${n(bw)}" ry="${n(3 * s)}" fill="${C.yellow}" ${ink(1.6)}/>
<rect x="${n(-2.6 * s)}" y="${n(top + 21 * s)}" width="${n(5.2 * s)}" height="${n(10 * s)}" fill="${C.gold}" ${ink(1.6)}/>
<path d="${poly([
    [-11 * s, top + 40 * s],
    [11 * s, top + 40 * s],
    [7 * s, top + 31 * s],
    [-7 * s, top + 31 * s],
  ], true)}" fill="${C.gold}" ${ink(1.8)}/>`;
}

function swords(s: number): string {
  const o = 14 * s;
  const blade = poly([
    [-3.6 * s, -12 * s + o],
    [-3.6 * s, -44 * s + o],
    [0, -54 * s + o],
    [3.6 * s, -44 * s + o],
    [3.6 * s, -12 * s + o],
  ], true);
  return `<path d="${blade}" fill="${C.steel}" ${ink(1.8)}/>
<path d="M${n(-1.2 * s)} ${n(-14 * s + o)} V${n(-46 * s + o)}" stroke="${C.white}" stroke-width="${n(1.6 * s)}"/>
<path d="M${n(-14 * s)} ${n(-14 * s + o)} Q0 ${n(-8 * s + o)} ${n(14 * s)} ${n(-14 * s + o)} L${n(12 * s)} ${n(-9 * s + o)} Q0 ${n(-4 * s + o)} ${n(-12 * s)} ${n(-9 * s + o)} Z" fill="${C.gold}" ${ink(1.6)}/>
<rect x="${n(-2.6 * s)}" y="${n(-8 * s + o)}" width="${n(5.2 * s)}" height="${n(10 * s)}" fill="${C.red}" ${ink(1.4)}/>
<circle cx="0" cy="${n(4.5 * s + o)}" r="${n(3.6 * s)}" fill="${C.gold}" ${ink(1.4)}/>`;
}

function pentacles(s: number): string {
  const r = 18 * s;
  let ridges = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ridges += `M${n(Math.cos(a) * (r - 1.5 * s))} ${n(Math.sin(a) * (r - 1.5 * s))} L${n(Math.cos(a) * (r - 4 * s))} ${n(Math.sin(a) * (r - 4 * s))}`;
  }
  return `<circle r="${n(r)}" fill="${C.gold}" ${ink(INK)}/>
<path d="${ridges}" stroke="${C.brown}" stroke-width="${n(1 * s)}"/>
<circle r="${n(r - 5 * s)}" fill="${C.yellow}" ${ink(1.4)}/>
${star5(0, 1 * s, r - 7 * s, C.red, 1.4)}
<path d="M${n(-r * 0.55)} ${n(-r * 0.55)} q${n(4 * s)} ${n(-4 * s)} ${n(9 * s)} ${n(-5 * s)}" fill="none" stroke="${C.white}" stroke-width="${n(1.8 * s)}" stroke-linecap="round"/>`;
}

const L = 102;
const R = 198;
const M = 150;

/** Emblem centres for 2–10 pips inside the picture area. */
export function pipLayout(count: number): [number, number][] {
  const col = (x: number, ys: number[]) => ys.map((y) => [x, y] as [number, number]);
  switch (count) {
    case 2:
      return col(M, [140, 284]);
    case 3:
      return col(M, [112, 206, 300]);
    case 4:
      return [...col(L, [134, 284]), ...col(R, [134, 284])];
    case 5:
      return [...col(L, [122, 296]), ...col(R, [122, 296]), [M, 209]];
    case 6:
      return [...col(L, [112, 206, 300]), ...col(R, [112, 206, 300])];
    case 7:
      return [...col(L, [112, 218, 312]), ...col(R, [112, 218, 312]), [M, 164]];
    case 8:
      return [...col(L, [104, 182, 260, 338]), ...col(R, [104, 182, 260, 338])];
    case 9:
      return [...col(L, [104, 182, 260, 338]), ...col(R, [104, 182, 260, 338]), [M, 221]];
    case 10:
      return [...col(L, [104, 182, 260, 338]), ...col(R, [104, 182, 260, 338]), [M, 143], [M, 299]];
    default:
      return [[M, 210]];
  }
}

/** Pip scale so tall emblems fit their row spacing. */
export function pipScale(suit: Suit, count: number): number {
  const spacing = count >= 8 ? 76 : 92;
  return Math.min(suit === 'pentacles' || suit === 'cups' ? 1.5 : 1.25, (spacing - 10) / EMBLEM_H[suit]);
}

/** Round badge marking the suit on court cards. */
export function suitMark(suit: Suit, x: number, y: number): string {
  return `<g><circle cx="${n(x + 2)}" cy="${n(y + 2)}" r="15" fill="${C.black}"/><circle cx="${n(x)}" cy="${n(y)}" r="15" fill="${C.yellow}" ${ink(2.2)}/>${emblem(suit, x, y + (suit === 'swords' ? -2 : suit === 'wands' ? 2 : 1), suit === 'pentacles' ? 0.62 : suit === 'cups' ? 0.48 : 0.36)}</g>`;
}
