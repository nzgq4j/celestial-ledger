// The Provençal deck's frame, drawn as an SVG that is laid over each painting:
// a narrow printed-cotton (indienne) border in the card's own colour, gold
// rules, and a cartouche holding a Roman numeral or, on court cards, the suit.
// Numerals are drawn as shapes, so the result does not depend on any font.
// Coordinates are in the card's 300 × 480 space.
import { CARD_WITH_WINDOW, H, W, WINDOW, n, numeral, roman, type FrameSpec, type Suit } from '../deck-kit/painted-frame.ts';
import { emblem } from './emblems.ts';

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

/** The printed border, tiled so it is the same when the card is turned over. */
function border(kind: Suit | 'major'): string {
  const { ground, dot } = DYE[kind];
  const { x, y, width: w, height: h, radius: r } = WINDOW;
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
  return `<path d="${CARD_WITH_WINDOW}" fill="${ground}" fill-rule="evenodd"/>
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

export function frame({ kind: k, number, court }: FrameSpec): string {
  const kind = k === 'back' ? 'major' : k;
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, CARTOUCHE_Y, INK);
    top = cartouche(Math.max(38, mark.width + 26), mark.markup);
  } else if (court && kind !== 'major') {
    top = cartouche(40, emblem(kind, 150, CARTOUCHE_Y));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
