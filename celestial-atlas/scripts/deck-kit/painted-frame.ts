// What the painted decks (Traditional, Provençal, Neon Circuit and Whimsical
// Cats) share when drawing their frames: the card and window sizes, and Roman numerals drawn
// as shapes, so the result does not depend on any font. Coordinates are in the
// card's 300 × 480 space.
export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export interface FrameSpec {
  /** The back is framed like a major unless a deck gives it a look of its own. */
  kind: Suit | 'major' | 'back';
  /** The number shown at the top; court cards and the back have none. */
  number?: number;
  /** Show the suit emblem at the top instead, for court cards. */
  court?: boolean;
}

/** Round to one decimal so the markup stays small. */
export const n = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};

export const W = 300;
export const H = 480;
/** The opening the painting shows through. Its ratio matches the paintings (1024 × 1696). */
export const WINDOW = { x: 16, y: 18, width: 268, height: 444, radius: 7 } as const;

/** The card's rounded outline with the window cut out; fill with the even-odd rule. */
export const CARD_WITH_WINDOW = ((): string => {
  const outer = `M12 0H288A12 12 0 0 1 300 12V468A12 12 0 0 1 288 480H12A12 12 0 0 1 0 468V12A12 12 0 0 1 12 0Z`;
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  return `${outer}M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
})();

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

export function numeral(label: string, cx: number, cy: number, ink: string): { markup: string; width: number } {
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
    markup: `<g transform="translate(${n(cx - width / 2)} ${n(cy - 7 * SIZE)}) scale(${SIZE})" fill="${ink}" fill-rule="evenodd">${paths.join('')}</g>`,
  };
}
