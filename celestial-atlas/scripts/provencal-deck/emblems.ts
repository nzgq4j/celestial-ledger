// The four suit emblems, drawn centred on (x, y) at scale s.
//   Wands      olive-wood staves with olive leaves and a lavender tie
//   Cups       Moustiers-style faience goblets
//   Swords     swords with brass hilts and a lavender ribbon
//   Pentacles  golden medallions stamped with a sunflower
import { C, n } from './lib.ts';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export function emblem(suit: Suit, x: number, y: number, s: number, rot = 0): string {
  const body = { wands, cups, swords, pentacles }[suit](s);
  return `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${rot})` : ''}">${body}</g>`;
}

/** Emblem heights at scale 1, for laying out pips. */
export const EMBLEM_H: Record<Suit, number> = { wands: 64, cups: 46, swords: 66, pentacles: 38 };

function wands(s: number): string {
  const h = 32 * s;
  const w = 3.4 * s;
  return `<path d="M${n(-w)} ${n(h)} C${n(-w * 0.6)} ${n(h * 0.3)} ${n(-w * 1.3)} ${n(-h * 0.3)} ${n(-w * 0.7)} ${n(-h)} L${n(w * 0.7)} ${n(-h)} C${n(w * 1.2)} ${n(-h * 0.3)} ${n(w * 0.6)} ${n(h * 0.3)} ${n(w)} ${n(h)} Z" fill="#9a7650" stroke="#6b4e30" stroke-width="${n(0.7 * s)}"/>
<path d="M0 ${n(h * 0.8)} C${n(-w * 0.3)} ${n(h * 0.2)} ${n(w * 0.2)} ${n(-h * 0.4)} 0 ${n(-h * 0.9)}" stroke="#c2a27a" stroke-width="${n(0.8 * s)}" fill="none"/>
<circle cx="${n(-w * 0.3)}" cy="${n(h * 0.1)}" r="${n(1 * s)}" fill="#6b4e30"/>
<ellipse cx="${n(-5 * s)}" cy="${n(-h - 2 * s)}" rx="${n(6 * s)}" ry="${n(2 * s)}" fill="${C.olive}" transform="rotate(-40 ${n(-5 * s)} ${n(-h - 2 * s)})"/>
<ellipse cx="${n(5 * s)}" cy="${n(-h - 3 * s)}" rx="${n(6 * s)}" ry="${n(2 * s)}" fill="${C.sage}" transform="rotate(40 ${n(5 * s)} ${n(-h - 3 * s)})"/>
<ellipse cx="0" cy="${n(-h - 6 * s)}" rx="${n(2 * s)}" ry="${n(5 * s)}" fill="${C.olive}"/>
<rect x="${n(-w * 1.15)}" y="${n(h * 0.45)}" width="${n(w * 2.3)}" height="${n(3 * s)}" fill="${C.lavender}"/>
<path d="M${n(w)} ${n(h * 0.5)} q${n(4 * s)} ${n(4 * s)} ${n(2 * s)} ${n(9 * s)}" stroke="${C.lavenderDeep}" stroke-width="${n(1.4 * s)}" fill="none"/>`;
}

function cups(s: number): string {
  const bw = 16 * s;
  const top = -22 * s;
  const bowl = `M${n(-bw)} ${n(top)} H${n(bw)} C${n(bw)} ${n(top + 18 * s)} ${n(bw * 0.5)} ${n(top + 24 * s)} 0 ${n(top + 24 * s)} C${n(-bw * 0.5)} ${n(top + 24 * s)} ${n(-bw)} ${n(top + 18 * s)} ${n(-bw)} ${n(top)} Z`;
  let dots = '';
  for (let i = 0; i < 5; i++) dots += `<circle cx="${n(-bw * 0.72 + i * bw * 0.36)}" cy="${n(top + 9 * s)}" r="${n(1.1 * s)}" fill="${C.sun}"/>`;
  return `<path d="${bowl}" fill="${C.white}" stroke="${C.blue}" stroke-width="${n(1.1 * s)}"/>
<path d="M${n(-bw + 0.5 * s)} ${n(top + 4 * s)} H${n(bw - 0.5 * s)}" stroke="${C.blue}" stroke-width="${n(2.2 * s)}"/>
<path d="M${n(-bw * 0.8)} ${n(top + 13 * s)} Q0 ${n(top + 17 * s)} ${n(bw * 0.8)} ${n(top + 13 * s)}" stroke="${C.blueMid}" stroke-width="${n(0.9 * s)}" fill="none"/>
${dots}
<ellipse cx="0" cy="${n(top)}" rx="${n(bw)}" ry="${n(3 * s)}" fill="${C.seaPale}" stroke="${C.blue}" stroke-width="${n(1 * s)}"/>
<rect x="${n(-2.4 * s)}" y="${n(top + 23 * s)}" width="${n(4.8 * s)}" height="${n(10 * s)}" fill="${C.white}" stroke="${C.blue}" stroke-width="${n(0.8 * s)}"/>
<circle cx="0" cy="${n(top + 27 * s)}" r="${n(3.2 * s)}" fill="${C.ochre}"/>
<path d="M${n(-10 * s)} ${n(top + 40 * s)} Q0 ${n(top + 30 * s)} ${n(10 * s)} ${n(top + 40 * s)} Z" fill="${C.white}" stroke="${C.blue}" stroke-width="${n(1 * s)}"/>
<path d="M${n(-9 * s)} ${n(top + 39 * s)} H${n(9 * s)}" stroke="${C.blue}" stroke-width="${n(1.4 * s)}"/>`;
}

function swords(s: number): string {
  const blade = `M${n(-3.2 * s)} ${n(-12 * s)} L${n(-3.2 * s)} ${n(-50 * s)} L0 ${n(-58 * s)} L${n(3.2 * s)} ${n(-50 * s)} L${n(3.2 * s)} ${n(-12 * s)} Z`;
  return `<g transform="translate(0 ${n(24 * s)})"><path d="${blade}" fill="#d9dce6" stroke="#7b7f95" stroke-width="${n(0.8 * s)}"/>
<path d="M0 ${n(-14 * s)} V${n(-54 * s)}" stroke="#9fa3b8" stroke-width="${n(0.8 * s)}"/>
<path d="M${n(-13 * s)} ${n(-12 * s)} q${n(-3 * s)} ${n(-5 * s)} ${n(2 * s)} ${n(-4 * s)} H${n(11 * s)} q${n(5 * s)} ${n(-1 * s)} ${n(2 * s)} ${n(4 * s)} Z" fill="${C.ochre}" stroke="${C.ochreDeep}" stroke-width="${n(0.7 * s)}"/>
<rect x="${n(-2.2 * s)}" y="${n(-12 * s)}" width="${n(4.4 * s)}" height="${n(11 * s)}" fill="#6b4e30"/>
<circle cx="0" cy="${n(1.5 * s)}" r="${n(3.4 * s)}" fill="${C.terracotta}" stroke="${C.ochreDeep}" stroke-width="${n(0.6 * s)}"/>
<path d="M${n(2 * s)} ${n(-14 * s)} q${n(10 * s)} ${n(-2 * s)} ${n(8 * s)} ${n(8 * s)} q${n(-4 * s)} ${n(-3 * s)} ${n(-6 * s)} ${n(0)}" fill="${C.lavender}"/></g>`;
}

function pentacles(s: number): string {
  const r = 18 * s;
  let petals = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 360;
    petals += `<ellipse cx="0" cy="${n(-r * 0.5)}" rx="${n(r * 0.13)}" ry="${n(r * 0.24)}" transform="rotate(${a})"/>`;
  }
  let beads = '';
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    beads += `<circle cx="${n(Math.cos(a) * r * 0.86)}" cy="${n(Math.sin(a) * r * 0.86)}" r="${n(r * 0.045)}"/>`;
  }
  return `<circle r="${n(r)}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="${n(1.2 * s)}"/>
<circle r="${n(r * 0.74)}" fill="#f6d36a" stroke="${C.ochreDeep}" stroke-width="${n(0.6 * s)}"/>
<g fill="${C.ochreDeep}">${beads}</g>
<g fill="${C.ochre}" stroke="${C.ochreDeep}" stroke-width="${n(0.3 * s)}">${petals}</g>
<circle r="${n(r * 0.24)}" fill="#6b4422"/><circle cx="${n(-r * 0.06)}" cy="${n(-r * 0.06)}" r="${n(r * 0.09)}" fill="#8a5a2e"/>`;
}

/* ---------- Pip layouts ---------- */

const L = 104;
const M = 150;
const R = 196;

/** Pip centres for 2 to 10 pips, inside the band y 64–330. */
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
  const rows = count >= 8 ? 4 : count >= 6 ? 3 : count >= 2 ? 3 : 1;
  const spacing = rows === 4 ? 74 : 92;
  const h = EMBLEM_H[suit];
  return Math.min(suit === 'pentacles' || suit === 'cups' ? 1.25 : 1.1, (spacing - 10) / h) * (count >= 8 && suit !== 'pentacles' ? 0.98 : 1);
}

/** Small corner pip used to mark the suit on court cards. */
export function suitMark(suit: Suit, x: number, y: number): string {
  return `<g><circle cx="${n(x)}" cy="${n(y)}" r="13" fill="${C.linen}" stroke="${C.ochreDeep}" stroke-width="1"/>${emblem(suit, x, y + (suit === 'swords' ? -2 : 0), suit === 'pentacles' ? 0.55 : suit === 'cups' ? 0.42 : 0.32)}</g>`;
}

export function crossedPair(suit: Suit, x: number, y: number, s: number): string {
  return emblem(suit, x, y, s, -28) + emblem(suit, x, y, s, 28);
}

export const SUIT_THEME: Record<Suit, { dress: string; over: string; accent: string; shawl: string }> = {
  wands: { dress: '#6d7a3c', over: '#e9dcb8', accent: C.terracotta, shawl: '#b8583a' },
  cups: { dress: '#2f4a78', over: '#f1e9d6', accent: C.sun, shawl: '#4d6fa3' },
  swords: { dress: '#6a5a8c', over: '#e6e1ee', accent: C.terracotta, shawl: '#8b7bc0' },
  pentacles: { dress: '#c07a2a', over: '#f4e6c2', accent: C.blue, shawl: '#d79a3b' },
};
