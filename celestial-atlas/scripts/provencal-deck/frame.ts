// The Provençal deck's frame, drawn as an SVG that is laid over each painting:
// a narrow printed-cotton (indienne) border in the card's own colour, gold
// rules, and a cartouche holding a Roman numeral or, on court cards, the suit.
// Numerals are drawn as shapes, so the result does not depend on any font.
// Coordinates are in the card's 300 × 480 space.
import { emblem, type Suit } from './emblems.ts';

/** Round to one decimal so the markup stays small. */
const n = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};

export const W = 300;
export const H = 480;
/** The opening the painting shows through. Its ratio matches the paintings (1024 × 1696). */
export const WINDOW = { x: 16, y: 18, width: 268, height: 444, radius: 7 } as const;

const GOLD = '#d9a441';
const GOLD_PALE = '#f6dc93';
const GOLD_DEEP = '#8a5a1c';
const LINEN = '#f8efdc';
const INK = '#2a2f55';

/** Border colours: indigo for the Major Arcana and the back, one dye per suit. */
export const DYE: Record<Suit | 'major', { ground: string; dot: string }> = {
  major: { ground: '#1f2f63', dot: '#c9563a' },
  wands: { ground: '#9a3f22', dot: '#f2c14e' },
  cups: { ground: '#1f5c86', dot: '#f8efdc' },
  swords: { ground: '#4b3c82', dot: '#cbb9ee' },
  pentacles: { ground: '#4f6126', dot: '#f2c14e' },
};

const ROMAN: readonly [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** 0 stays "0", as on the Fool. */
export function roman(value: number): string {
  if (value === 0) return '0';
  let out = '';
  let rest = value;
  for (const [size, mark] of ROMAN) {
    while (rest >= size) {
      out += mark;
      rest -= size;
    }
  }
  return out;
}

/** Glyph widths and outlines on a 14-unit cap height, with small slab serifs. */
const GLYPHS: Record<string, { w: number; d: string }> = {
  I: { w: 5.4, d: 'M0 0H5.4V1.1L4.1 1.6V12.4L5.4 12.9V14H0V12.9L1.3 12.4V1.6L0 1.1Z' },
  V: { w: 12, d: 'M0 0H5.2V1.1L4.2 1.5L6.8 9.6L9.2 1.5L8 1.1V0H12V1.1L11 1.5L7 14H5.6L1.1 1.5L0 1.1Z' },
  X: {
    w: 12,
    d: 'M0 0H5.4V1.1L4.6 1.5L6.6 5L8.6 1.5L7.6 1.1V0H11.6V1.1L10.4 1.6L7.3 6.3L10.9 12.4L12 12.9V14H6.6V12.9L7.4 12.5L5.4 8.7L3.2 12.4L4.3 12.9V14H0V12.9L1.3 12.4L4.7 7.4L1.2 1.6L0 1.1Z',
  },
  '0': { w: 10, d: 'M5 0C8.2 0 10 3 10 7S8.2 14 5 14S0 11 0 7S1.8 0 5 0ZM5 1.3C3.6 1.3 2.9 3.6 2.9 7S3.6 12.7 5 12.7S7.1 10.4 7.1 7S6.4 1.3 5 1.3Z' },
};
const GAP = 1.5;
const SIZE = 0.92;

function numeral(label: string, cx: number, cy: number): { markup: string; width: number } {
  const glyphs = [...label].map((c) => GLYPHS[c]);
  const width = (glyphs.reduce((sum, g) => sum + g.w, 0) + GAP * (glyphs.length - 1)) * SIZE;
  let x = 0;
  const paths = glyphs.map((g) => {
    const p = `<path transform="translate(${n(x)} 0)" d="${g.d}"/>`;
    x += g.w + GAP;
    return p;
  });
  return {
    width,
    markup: `<g transform="translate(${n(cx - width / 2)} ${n(cy - 7 * SIZE)}) scale(${SIZE})" fill="${INK}" fill-rule="evenodd">${paths.join('')}</g>`,
  };
}

/** The printed border, tiled so it is the same when the card is turned over. */
function border(kind: Suit | 'major'): string {
  const { ground, dot } = DYE[kind];
  const outer = `M12 0H288A12 12 0 0 1 300 12V468A12 12 0 0 1 288 480H12A12 12 0 0 1 0 468V12A12 12 0 0 1 12 0Z`;
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  const hole = `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  const flower = (cx: number, cy: number): string => {
    let petals = '';
    for (let i = 0; i < 5; i++) petals += `<ellipse cx="0" cy="-2.7" rx="1.25" ry="1.9" transform="rotate(${i * 72})"/>`;
    return `<g transform="translate(${n(cx)} ${n(cy)})" fill="${GOLD}">${petals}<circle r="1.15" fill="${dot}"/></g>`;
  };
  const half: string[] = [];
  const along = (count: number, from: number, to: number, place: (v: number) => [number, number]): void => {
    const step = (to - from) / count;
    for (let i = 0; i <= count; i++) half.push(flower(...place(from + i * step)));
    for (let i = 0; i < count; i++) {
      const [cx, cy] = place(from + (i + 0.5) * step);
      half.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="1.1" fill="${dot}"/>`);
    }
  };
  along(18, 9, 291, (v) => [v, 8.6]);
  along(28, 24, 456, (v) => [7.8, v]);
  const side = half.join('');
  return `<path d="${outer}${hole}" fill="${ground}" fill-rule="evenodd"/>
${side}<g transform="rotate(180 150 240)">${side}</g>
<rect x="1.2" y="1.2" width="297.6" height="477.6" rx="11" fill="none" stroke="${GOLD_DEEP}" stroke-width="1.2"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD_DEEP}" stroke-width="3.4"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD_PALE}" stroke-width="0.7"/>`;
}

const CARTOUCHE_Y = 18;

function cartouche(width: number, content: string): string {
  const cx = 150;
  const cy = CARTOUCHE_Y;
  const hw = width / 2;
  const hh = 13;
  const shape = (grow: number): string => {
    const a = hw + grow;
    const b = hh + grow;
    return `M${n(cx - a + 6)} ${n(cy - b)}H${n(cx + a - 6)}Q${n(cx + a - 5)} ${n(cy - 5)} ${n(cx + a + 4)} ${cy}Q${n(cx + a - 5)} ${n(cy + 5)} ${n(cx + a - 6)} ${n(cy + b)}H${n(cx - a + 6)}Q${n(cx - a + 5)} ${n(cy + 5)} ${n(cx - a - 4)} ${cy}Q${n(cx - a + 5)} ${n(cy - 5)} ${n(cx - a + 6)} ${n(cy - b)}Z`;
  };
  return `<path d="${shape(1.6)}" fill="${GOLD_DEEP}"/><path d="${shape(1)}" fill="${GOLD}"/><path d="${shape(-0.6)}" fill="${LINEN}"/>${content}`;
}

export interface FrameSpec {
  kind: Suit | 'major';
  /** The number shown at the top; court cards and the back have none. */
  number?: number;
  /** Show the suit emblem at the top instead, for court cards. */
  court?: boolean;
}

export function frame({ kind, number, court }: FrameSpec): string {
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, CARTOUCHE_Y);
    top = cartouche(Math.max(38, mark.width + 26), mark.markup);
  } else if (court && kind !== 'major') {
    top = cartouche(40, emblem(kind, 150, CARTOUCHE_Y));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
