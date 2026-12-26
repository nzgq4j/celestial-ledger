// The Whimsical Cats frame, drawn as an SVG that is laid over each painting: a
// border in the card's own colour with paw prints walking round it, a scalloped
// lace edge, and a plaque with cat ears holding a Roman numeral or, on court
// cards, the suit. Coordinates are in the card's 300 × 480 space.
import { CARD_WITH_WINDOW, H, W, WINDOW, n, numeral, roman, type FrameSpec } from '../deck-kit/painted-frame.ts';
import { emblem, paw } from './emblems.ts';

const CREAM = '#fff6e6';
const GOLD = '#d9a441';
const GOLD_DEEP = '#8a5a1c';
const INK = '#4a3428';
const BLUSH = '#e8a99c';

/** Border colours: rose for the Major Arcana, one per suit, and midnight blue for the back. */
export const DYE: Record<FrameSpec['kind'], { ground: string; paw: string }> = {
  major: { ground: '#a9505c', paw: '#f7d3bd' },
  wands: { ground: '#b8602a', paw: '#fbdc9c' },
  cups: { ground: '#33727e', paw: '#cfe8e0' },
  swords: { ground: '#5f4886', paw: '#dccbf0' },
  pentacles: { ground: '#5f7434', paw: '#f0dc92' },
  back: { ground: '#223a63', paw: '#e3bd6a' },
};

/** The border, tiled so it is the same when the card is turned over. */
function border(kind: FrameSpec['kind']): string {
  const { ground, paw: print } = DYE[kind];
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  const lace: string[] = [];
  const eyelets: string[] = [];
  const scallop = (cx: number, cy: number, ex: number, ey: number): void => {
    lace.push(`<circle cx="${n(cx)}" cy="${n(cy)}" r="5.2"/>`);
    eyelets.push(`<circle cx="${n(ex)}" cy="${n(ey)}" r="0.9"/>`);
  };
  const across = 28;
  const down = 46;
  for (let i = 0; i <= across; i++) scallop(x + (i * w) / across, y - 1, x + (i * w) / across, y - 3.4);
  for (let i = 1; i < down; i++) scallop(x - 1, y + (i * h) / down, x - 3.2, y + (i * h) / down);
  // Paw prints step to either side of the line they follow, as real ones do.
  const prints: string[] = [];
  const steps = (count: number, place: (t: number, side: number) => string): void => {
    for (let i = 0; i < count; i++) prints.push(`<g transform="${place((i + 0.5) / count, i % 2 ? 0.7 : -0.7)} scale(0.62)">${paw(print)}</g>`);
  };
  steps(18, (t, side) => `translate(${n(10 + t * 280)} ${n(6.2 + side)}) rotate(90)`);
  steps(30, (t, side) => `translate(${n(5.7 + side)} ${n(468 - t * 454)})`);
  const half = `<g fill="${CREAM}">${lace.join('')}</g><g fill="${ground}">${eyelets.join('')}</g>${prints.join('')}`;
  return `<defs><clipPath id="edge"><path d="${CARD_WITH_WINDOW}" clip-rule="evenodd"/></clipPath></defs>
<path d="${CARD_WITH_WINDOW}" fill="${ground}" fill-rule="evenodd"/>
<g clip-path="url(#edge)">${half}<g transform="rotate(180 150 240)">${half}</g></g>
<rect x="0.8" y="0.8" width="298.4" height="478.4" rx="11.4" fill="none" stroke="${GOLD_DEEP}" stroke-opacity="0.7" stroke-width="1.2"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD_DEEP}" stroke-width="2.6"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`;
}

const PLAQUE_Y = 22;

/** A cream plaque with two cat ears. */
function plaque(width: number, content: string): string {
  const cx = 150;
  const hw = width / 2;
  const top = PLAQUE_Y - 12;
  const bottom = PLAQUE_Y + 13;
  const [l, r] = [cx - hw, cx + hw];
  const shape = `M${n(l + 2)} ${top + 8}L${n(l + 1)} ${top - 7.5}Q${n(l + 1)} ${top - 9} ${n(l + 2.6)} ${top - 8.2}L${n(l + 14)} ${top}H${n(r - 14)}L${n(r - 2.6)} ${top - 8.2}Q${n(r - 1)} ${top - 9} ${n(r - 1)} ${top - 7.5}L${n(r - 2)} ${top + 8}Q${n(r + 2)} ${bottom} ${n(r - 12)} ${bottom}H${n(l + 12)}Q${n(l - 2)} ${bottom} ${n(l + 2)} ${top + 8}Z`;
  const ears = `M${n(l + 3.6)} ${top + 2}L${n(l + 3)} ${top - 5}L${n(l + 9.4)} ${top - 0.4}ZM${n(r - 3.6)} ${top + 2}L${n(r - 3)} ${top - 5}L${n(r - 9.4)} ${top - 0.4}Z`;
  return `<g stroke-linejoin="round"><path d="${shape}" fill="${GOLD}" stroke="${GOLD_DEEP}" stroke-width="3.6"/><path d="${shape}" fill="${CREAM}" stroke="${GOLD}" stroke-width="1.8"/><path d="${ears}" fill="${BLUSH}"/></g>${content}`;
}

export function frame({ kind, number, court }: FrameSpec): string {
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, PLAQUE_Y, INK);
    top = plaque(Math.max(42, mark.width + 26), mark.markup);
  } else if (court && kind !== 'major' && kind !== 'back') {
    top = plaque(44, emblem(kind, 150, PLAQUE_Y));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
