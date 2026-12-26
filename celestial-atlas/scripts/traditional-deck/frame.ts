// The Traditional frame, drawn as an SVG that is laid over each painting: an
// enamelled border in the card's own colour set with gold fleurs-de-lis and
// studs, a beaded gold moulding, and a gilded plaque holding a Roman numeral
// or, on court cards, the suit. Coordinates are in the card's 300 × 480 space.
import { CARD_WITH_WINDOW, H, W, WINDOW, n, numeral, roman, type FrameSpec } from '../deck-kit/painted-frame.ts';
import { emblem, fleur } from './emblems.ts';

const GOLD = '#d9ab3c';
const GOLD_PALE = '#f6dd8c';
const GOLD_DEEP = '#6e4712';
const PARCHMENT = '#f8ecd0';
const INK = '#561220';

/** Border colours: wine red for the Major Arcana and the back, and one per suit. */
export const DYE: Record<FrameSpec['kind'], { ground: string }> = {
  major: { ground: '#6a1424' },
  wands: { ground: '#8f3f14' },
  cups: { ground: '#1d3f7c' },
  swords: { ground: '#3b4358' },
  pentacles: { ground: '#1f5a3c' },
  back: { ground: '#4a0e1c' },
};

/** The border, tiled so it is the same when the card is turned over. */
function border(kind: FrameSpec['kind']): string {
  const { ground } = DYE[kind];
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  const ornaments: string[] = [];
  const studs: string[] = [];
  const beads: string[] = [];
  // A fleur-de-lis at every step and a stud between, all pointing outward.
  const run = (count: number, from: [number, number], to: [number, number], turn: number): void => {
    const at = (t: number): [number, number] => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    for (let i = 0; i < count; i++) {
      const [fx, fy] = at((i + 0.5) / count);
      ornaments.push(`<g transform="translate(${n(fx)} ${n(fy)}) rotate(${turn}) scale(0.92)">${fleur(GOLD)}</g>`);
      if (i === 0) continue;
      const [sx, sy] = at(i / count);
      studs.push(`<circle cx="${n(sx)}" cy="${n(sy)}" r="1.3"/>`);
    }
  };
  run(13, [17, 8.4], [283, 8.4], 0);
  run(21, [7.6, 463], [7.6, 17], -90);
  const across = 54;
  const down = 90;
  for (let i = 0; i <= across; i++) beads.push(`<circle cx="${n(x + (i * w) / across)}" cy="${n(y - 1.6)}" r="1.2"/>`);
  for (let i = 1; i < down; i++) beads.push(`<circle cx="${n(x - 1.6)}" cy="${n(y + (i * h) / down)}" r="1.2"/>`);
  const corner = (cx: number, cy: number): string =>
    `<g transform="translate(${cx} ${cy})"><circle r="4.7" fill="${GOLD}" stroke="${GOLD_DEEP}" stroke-width="0.7"/><g fill="${GOLD_PALE}"><circle cx="2" r="1.6"/><circle cx="-2" r="1.6"/><circle cy="2" r="1.6"/><circle cy="-2" r="1.6"/></g><circle r="1.2" fill="${ground}"/></g>`;
  const half = `<g fill="${GOLD}">${studs.join('')}</g>${ornaments.join('')}<g fill="${GOLD_PALE}" stroke="${GOLD_DEEP}" stroke-width="0.4">${beads.join('')}</g>${corner(9.2, 9.8)}${corner(290.8, 9.8)}`;
  return `<path d="${CARD_WITH_WINDOW}" fill="${ground}" fill-rule="evenodd"/>
${half}<g transform="rotate(180 150 240)">${half}</g>
<rect x="1" y="1" width="298" height="478" rx="11.2" fill="none" stroke="${GOLD}" stroke-width="1.6"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD_DEEP}" stroke-width="2.4"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${GOLD}" stroke-width="1.4"/>`;
}

const PLAQUE_Y = 23;

/** A parchment plaque in a gilded rim, with a point at each end. */
function plaque(width: number, content: string): string {
  const [l, r] = [150 - width / 2, 150 + width / 2];
  const [t, b] = [PLAQUE_Y - 13, PLAQUE_Y + 13];
  const shape = `M${n(l + 7)} ${t}H${n(r - 7)}Q${n(r - 6)} ${t + 6} ${n(r)} ${t + 7}Q${n(r)} ${t + 11} ${n(r + 5)} ${PLAQUE_Y}Q${n(r)} ${b - 11} ${n(r)} ${b - 7}Q${n(r - 6)} ${b - 6} ${n(r - 7)} ${b}H${n(l + 7)}Q${n(l + 6)} ${b - 6} ${n(l)} ${b - 7}Q${n(l)} ${b - 11} ${n(l - 5)} ${PLAQUE_Y}Q${n(l)} ${t + 11} ${n(l)} ${t + 7}Q${n(l + 6)} ${t + 6} ${n(l + 7)} ${t}Z`;
  return `<g stroke-linejoin="round"><path d="${shape}" fill="${GOLD}" stroke="${GOLD_DEEP}" stroke-width="5"/><path d="${shape}" fill="${PARCHMENT}" stroke="${GOLD}" stroke-width="3.2"/><path d="${shape}" fill="none" stroke="${GOLD_PALE}" stroke-width="0.8"/></g>${content}`;
}

export function frame({ kind, number, court }: FrameSpec): string {
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, PLAQUE_Y, INK);
    top = plaque(Math.max(40, mark.width + 24), mark.markup);
  } else if (court && kind !== 'major' && kind !== 'back') {
    top = plaque(40, emblem(kind, 150, PLAQUE_Y));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
