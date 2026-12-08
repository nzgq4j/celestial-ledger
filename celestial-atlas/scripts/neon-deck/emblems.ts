// The four Neon Circuit suit emblems, drawn centred on (x, y) at scale s.
//   Wands      amber fibre-optic rods with branching traces and a spark
//   Cups       cyan holographic chalices holding a wave of light
//   Swords     magenta light-blades with a white-hot core
//   Pentacles  green microchip coins stamped with a five-pointed star
import { C, glow, n, pentagram, poly } from './lib.ts';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export const SUIT_COLOR: Record<Suit, string> = { wands: C.amber, cups: C.cyan, swords: C.magenta, pentacles: C.green };

export function emblem(suit: Suit, x: number, y: number, s: number, rot = 0): string {
  const body = { wands, cups, swords, pentacles }[suit](s, SUIT_COLOR[suit]);
  return `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''}" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="${glow()}">${body}</g>`;
}

/** Emblem heights at scale 1, for laying out pips. */
export const EMBLEM_H: Record<Suit, number> = { wands: 66, cups: 46, swords: 66, pentacles: 40 };

function wands(s: number, c: string): string {
  const h = 30 * s;
  return `<path d="M0 ${n(h)} V${n(-h + 4 * s)}" stroke="${c}" stroke-width="${n(3.2 * s)}"/>
<path d="M0 ${n(h)} V${n(-h + 4 * s)}" stroke="${C.white}" stroke-width="${n(1 * s)}"/>
<path d="M0 ${n(8 * s)} L${n(-7 * s)} ${n(1 * s)} V${n(-7 * s)} M0 ${n(-6 * s)} L${n(7 * s)} ${n(-13 * s)} V${n(-19 * s)} M0 ${n(18 * s)} L${n(6 * s)} ${n(12 * s)}" stroke="${c}" stroke-width="${n(1 * s)}"/>
<g fill="${c}" stroke="none"><circle cx="${n(-7 * s)}" cy="${n(-7 * s)}" r="${n(1.6 * s)}"/><circle cx="${n(7 * s)}" cy="${n(-19 * s)}" r="${n(1.6 * s)}"/><circle cx="${n(6 * s)}" cy="${n(12 * s)}" r="${n(1.6 * s)}"/></g>
<path d="M${n(-3 * s)} ${n(h)} H${n(3 * s)} M${n(-4 * s)} ${n(h - 4 * s)} H${n(4 * s)}" stroke="${c}" stroke-width="${n(1.4 * s)}"/>
<circle cx="0" cy="${n(-h)}" r="${n(4 * s)}" fill="${C.white}" fill-opacity="0.9" stroke="${c}" stroke-width="${n(1.2 * s)}"/>
<path d="M0 ${n(-h - 7 * s)} V${n(-h - 12 * s)} M${n(-6 * s)} ${n(-h - 4 * s)} L${n(-10 * s)} ${n(-h - 8 * s)} M${n(6 * s)} ${n(-h - 4 * s)} L${n(10 * s)} ${n(-h - 8 * s)}" stroke="${c}" stroke-width="${n(1.2 * s)}"/>`;
}

function cups(s: number, c: string): string {
  const bw = 14 * s;
  const top = -20 * s;
  const bowl = `M${n(-bw)} ${n(top)} H${n(bw)} C${n(bw)} ${n(top + 14 * s)} ${n(bw * 0.55)} ${n(top + 20 * s)} 0 ${n(top + 20 * s)} C${n(-bw * 0.55)} ${n(top + 20 * s)} ${n(-bw)} ${n(top + 14 * s)} ${n(-bw)} ${n(top)} Z`;
  return `<path d="${bowl}" fill="${c}" fill-opacity="0.18" stroke="${c}" stroke-width="${n(1.5 * s)}"/>
<path d="M${n(-bw * 0.8)} ${n(top + 6 * s)} q${n(3.5 * s)} ${n(-3 * s)} ${n(7 * s)} 0 t${n(7 * s)} 0 t${n(7 * s)} 0 t${n(7 * s)} 0" stroke="${C.white}" stroke-width="${n(1 * s)}"/>
<path d="M0 ${n(top + 20 * s)} V${n(top + 34 * s)}" stroke="${c}" stroke-width="${n(2 * s)}"/>
<path d="${poly([
    [-10 * s, top + 41 * s],
    [10 * s, top + 41 * s],
    [6 * s, top + 34 * s],
    [-6 * s, top + 34 * s],
  ], true)}" stroke="${c}" stroke-width="${n(1.4 * s)}"/>
<g fill="${c}" stroke="none"><circle cx="${n(-4 * s)}" cy="${n(top - 5 * s)}" r="${n(1.2 * s)}"/><circle cx="${n(3 * s)}" cy="${n(top - 9 * s)}" r="${n(1.5 * s)}"/><circle cx="${n(6 * s)}" cy="${n(top - 4 * s)}" r="${n(1 * s)}"/></g>`;
}

function swords(s: number, c: string): string {
  const o = 14 * s;
  const blade = poly([
    [-3 * s, -12 * s + o],
    [-3 * s, -44 * s + o],
    [0, -52 * s + o],
    [3 * s, -44 * s + o],
    [3 * s, -12 * s + o],
  ], true);
  return `<path d="${blade}" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="${n(1.4 * s)}"/>
<path d="M0 ${n(-14 * s + o)} V${n(-48 * s + o)}" stroke="${C.white}" stroke-width="${n(1.2 * s)}"/>
<path d="M${n(-12 * s)} ${n(-12 * s + o)} H${n(12 * s)}" stroke="${c}" stroke-width="${n(2.4 * s)}"/>
<g fill="${c}" stroke="none"><circle cx="${n(-13 * s)}" cy="${n(-12 * s + o)}" r="${n(2 * s)}"/><circle cx="${n(13 * s)}" cy="${n(-12 * s + o)}" r="${n(2 * s)}"/></g>
<rect x="${n(-2.2 * s)}" y="${n(-11 * s + o)}" width="${n(4.4 * s)}" height="${n(10 * s)}" stroke="${c}" stroke-width="${n(1.2 * s)}"/>
<circle cx="0" cy="${n(2 * s + o)}" r="${n(3 * s)}" stroke="${c}" stroke-width="${n(1.4 * s)}"/>`;
}

function pentacles(s: number, c: string): string {
  const r = 18 * s;
  let pins = '';
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    pins += `M${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)} L${n(Math.cos(a) * (r + 3 * s))} ${n(Math.sin(a) * (r + 3 * s))}`;
  }
  return `<circle r="${n(r)}" fill="${c}" fill-opacity="0.12" stroke="${c}" stroke-width="${n(1.6 * s)}"/>
<path d="${pins}" stroke="${c}" stroke-width="${n(1 * s)}"/>
<circle r="${n(r - 4 * s)}" stroke="${c}" stroke-width="${n(0.7 * s)}" stroke-dasharray="${n(2 * s)} ${n(2 * s)}"/>
<path d="${poly(pentagram(0, 0, r - 5 * s), true)}" stroke="${C.white}" stroke-width="${n(1.1 * s)}"/>
<rect x="${n(-3 * s)}" y="${n(-3 * s)}" width="${n(6 * s)}" height="${n(6 * s)}" fill="${c}" stroke="none"/>`;
}

const L = 102;
const R = 198;
const M = 150;

/** Emblem centres for 2–10 pips inside the picture area. */
export function pipLayout(count: number): [number, number][] {
  const col = (x: number, ys: number[]) => ys.map((y) => [x, y] as [number, number]);
  switch (count) {
    case 2:
      return col(M, [128, 272]);
    case 3:
      return col(M, [104, 198, 292]);
    case 4:
      return [...col(L, [124, 274]), ...col(R, [124, 274])];
    case 5:
      return [...col(L, [112, 286]), ...col(R, [112, 286]), [M, 199]];
    case 6:
      return [...col(L, [104, 198, 292]), ...col(R, [104, 198, 292])];
    case 7:
      return [...col(L, [104, 210, 304]), ...col(R, [104, 210, 304]), [M, 156]];
    case 8:
      return [...col(L, [98, 176, 254, 322]), ...col(R, [98, 176, 254, 322])];
    case 9:
      return [...col(L, [96, 172, 248, 324]), ...col(R, [96, 172, 248, 324]), [M, 210]];
    case 10:
      return [...col(L, [94, 170, 246, 322]), ...col(R, [94, 170, 246, 322]), [M, 132], [M, 284]];
    default:
      return [[M, 200]];
  }
}

/** Pip scale so tall emblems fit their row spacing. */
export function pipScale(suit: Suit, count: number): number {
  const spacing = count >= 8 ? 74 : 92;
  return Math.min(suit === 'pentacles' || suit === 'cups' ? 1.25 : 1.1, (spacing - 10) / EMBLEM_H[suit]);
}

/** Small badge marking the suit on court cards. */
export function suitMark(suit: Suit, x: number, y: number): string {
  const c = SUIT_COLOR[suit];
  return `<g><circle cx="${n(x)}" cy="${n(y)}" r="13" fill="${C.bg}" stroke="${c}" stroke-width="1.2" filter="${glow()}"/>${emblem(suit, x, y + (suit === 'swords' ? -2 : 0), suit === 'pentacles' ? 0.5 : suit === 'cups' ? 0.42 : 0.32)}</g>`;
}
