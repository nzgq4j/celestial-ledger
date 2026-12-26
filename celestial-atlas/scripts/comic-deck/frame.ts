// The Silver Age frame, drawn as an SVG that is laid over each painting: cream
// newsprint with halftone dots in the card's own colour, heavy ink outlines, an
// inked starburst in each corner, and a yellow caption box holding a Roman
// numeral or, on court cards, the suit. Coordinates are in the card's 300 × 480
// space.
import { CARD_WITH_WINDOW, H, W, WINDOW, n, numeral, roman, type FrameSpec } from '../deck-kit/painted-frame.ts';
import { emblem, star } from './emblems.ts';

export const INK = '#0b0b14';
const YELLOW = '#ffd23f';

/** The paper and its printed dots: red for the Major Arcana, one colour per suit, blue for the back. */
const PRINT: Record<FrameSpec['kind'], { paper: string; dot: string; star: string }> = {
  major: { paper: '#fff1cf', dot: '#e2231a', star: YELLOW },
  wands: { paper: '#fff1cf', dot: '#f26b1d', star: YELLOW },
  cups: { paper: '#fff1cf', dot: '#1f7fd1', star: YELLOW },
  swords: { paper: '#fff1cf', dot: '#6b3fa0', star: YELLOW },
  pentacles: { paper: '#fff1cf', dot: '#2f9e4f', star: YELLOW },
  back: { paper: YELLOW, dot: '#f26b1d', star: '#fff1cf' },
};

/** The border, the same when the card is turned over. */
function border(kind: FrameSpec['kind']): string {
  const { paper, dot, star: burst } = PRINT[kind];
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  const cell = `<circle cx="1.5" cy="1.5" r="1" fill="${dot}"/><circle cx="4.5" cy="4.5" r="1" fill="${dot}"/>`;
  const corners = [
    [11, 12],
    [289, 12],
    [11, 468],
    [289, 468],
  ]
    .map(([cx, cy]) => `<path d="${star(cx, cy, 8.4, 4.2, 8)}" fill="${burst}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="1.8" fill="${dot}"/>`)
    .join('');
  return `<defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">${cell}</pattern></defs>
<path d="${CARD_WITH_WINDOW}" fill="${paper}" fill-rule="evenodd"/>
<path d="${CARD_WITH_WINDOW}" fill="url(#dots)" fill-rule="evenodd"/>
<rect x="1.8" y="1.8" width="296.4" height="476.4" rx="10.4" fill="none" stroke="${INK}" stroke-width="3.6"/>
<rect x="${x - 1.7}" y="${y - 1.7}" width="${w + 3.4}" height="${h + 3.4}" rx="${r + 1.7}" fill="none" stroke="${paper}" stroke-width="5.4"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${INK}" stroke-width="3"/>
${corners}`;
}

const BOX_Y = 23;

/** A comic caption box: a slightly uneven yellow panel over a hard black shadow. */
function caption(width: number, content: string): string {
  const [l, r, t, b] = [150 - width / 2, 150 + width / 2, BOX_Y - 13, BOX_Y + 13];
  const shape = `M${n(l)} ${t + 1.4}L${n(r)} ${t - 0.6}L${n(r - 0.8)} ${b - 0.8}L${n(l + 0.8)} ${b + 0.8}Z`;
  return `<path d="${shape}" transform="translate(2.6 2.8)" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="${shape}" fill="${YELLOW}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${content}`;
}

export function frame({ kind, number, court }: FrameSpec): string {
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, BOX_Y, INK);
    top = caption(Math.max(38, mark.width + 20), mark.markup);
  } else if (court && kind !== 'major' && kind !== 'back') {
    top = caption(38, emblem(kind, 150, BOX_Y, INK));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
