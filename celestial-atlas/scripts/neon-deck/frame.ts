// The Neon Circuit frame, drawn as an SVG that is laid over each painting: a
// near-black circuit board whose traces and solder pads glow in the card's own
// colour, a neon tube round the window, and a chamfered readout holding a Roman
// numeral or, on court cards, the suit. Coordinates are in the card's 300 × 480
// space.
import { CARD_WITH_WINDOW, H, W, WINDOW, n, numeral, roman, type FrameSpec } from '../deck-kit/painted-frame.ts';
import { emblem } from './emblems.ts';

/** The circuit board itself, the same on every card. */
export const BOARD = '#05070c';
const PANEL = '#0b1120';

/** The neon: cyan for the Major Arcana, violet for the back, one per suit. */
const NEON: Record<FrameSpec['kind'], { glow: string; tube: string }> = {
  major: { glow: '#4deeea', tube: '#d8fffd' },
  wands: { glow: '#ff9d2e', tube: '#ffe9c4' },
  cups: { glow: '#2fb4ff', tube: '#d3efff' },
  swords: { glow: '#ff3df2', tube: '#ffd9fb' },
  pentacles: { glow: '#3dea84', tube: '#d6ffe5' },
  back: { glow: '#a06bff', tube: '#e8dcff' },
};

/** A tube of light: a wide soft stroke under a thin bright one. */
const tube = (d: string, glow: string, core: string, width: number): string =>
  `<path d="${d}" stroke="${glow}" stroke-opacity="0.3" stroke-width="${n(width * 3.2)}"/><path d="${d}" stroke="${core}" stroke-width="${width}"/>`;

/** One length of circuit: a trace that steps out and back, two stubs and a pad. */
function circuit(length: number): { traces: string; pads: [number, number][] } {
  const [a, b] = [length * 0.3, length * 0.7];
  const [inner, outer] = [2.7, -2.7];
  return {
    traces: `M0 ${inner}H${n(a - 2.7)}L${n(a + 2.7)} ${outer}H${n(b - 2.7)}L${n(b + 2.7)} ${inner}H${n(length)}M0 ${outer}H${n(a - 5.4)}M${n(b + 5.4)} ${outer}H${n(length)}M${n(length / 2 - 4)} ${inner}H${n(length / 2 + 4)}`,
    pads: [
      [a - 5.4, outer],
      [b + 5.4, outer],
      [length / 2 - 4, inner],
      [length / 2 + 4, inner],
    ],
  };
}

/** The border, tiled so it is the same when the card is turned over. */
function border(kind: FrameSpec['kind']): string {
  const { glow, tube: core } = NEON[kind];
  const { x, y, width: w, height: h, radius: r } = WINDOW;
  /** `count` lengths of circuit in a row from (fx, fy), turned to run along a side. */
  const run = (count: number, total: number, fx: number, fy: number, turn: number): string => {
    const { traces, pads } = circuit(total / count);
    let out = '';
    for (let i = 0; i < count; i++) {
      out += `<g transform="translate(${n((i * total) / count)} 0)"><path d="${traces}" fill="none" stroke="${glow}" stroke-width="0.9" stroke-opacity="0.85"/>${pads
        .map(([px, py]) => `<circle cx="${n(px)}" cy="${py}" r="1.5" fill="${BOARD}" stroke="${core}" stroke-width="0.8"/>`)
        .join('')}</g>`;
    }
    return `<g transform="translate(${fx} ${fy}) rotate(${turn})">${out}</g>`;
  };
  // A small chip with a lit centre in each corner; the traces run into it.
  const chip = (cx: number, cy: number): string =>
    `<g transform="translate(${cx} ${cy})"><path d="M-3 -5H3L5 -3V3L3 5H-3L-5 3V-3Z" fill="${PANEL}" stroke="${glow}" stroke-width="1.1"/><path d="M0 -3.2L0.9 -0.9L3.2 0L0.9 0.9L0 3.2L-0.9 0.9L-3.2 0L-0.9 -0.9Z" fill="${core}"/></g>`;
  const half = `${run(7, 276, 12, 9.2, 0)}${run(12, 454, 8.4, 467, -90)}${chip(9.4, 10)}${chip(290.6, 10)}`;
  const edge = `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  return `<path d="${CARD_WITH_WINDOW}" fill="${BOARD}" fill-rule="evenodd"/>
${half}<g transform="rotate(180 150 240)">${half}</g>
<rect x="0.8" y="0.8" width="298.4" height="478.4" rx="11.4" fill="none" stroke="${glow}" stroke-opacity="0.55" stroke-width="1.2"/>
<g fill="none">${tube(edge, glow, core, 1.1)}</g>`;
}

const READOUT_Y = 23;

/** A chamfered dark panel with a neon rim and a contact pin at each side. */
function readout(kind: FrameSpec['kind'], width: number, content: string): string {
  const { glow, tube: core } = NEON[kind];
  const [l, r, t, b] = [150 - width / 2, 150 + width / 2, READOUT_Y - 13, READOUT_Y + 13];
  const shape = `M${n(l + 7)} ${t}H${n(r - 7)}L${n(r)} ${t + 7}V${b - 7}L${n(r - 7)} ${b}H${n(l + 7)}L${n(l)} ${b - 7}V${t + 7}Z`;
  const pins = `M${n(l - 6)} ${READOUT_Y - 3}V${READOUT_Y + 3}M${n(r + 6)} ${READOUT_Y - 3}V${READOUT_Y + 3}`;
  return `<path d="${shape}" fill="${PANEL}" stroke="${BOARD}" stroke-width="6" stroke-linejoin="round"/><g fill="none" stroke-linejoin="round" stroke-linecap="round">${tube(shape, glow, core, 1.4)}${tube(pins, glow, core, 1.2)}</g>${content}`;
}

export function frame({ kind, number, court }: FrameSpec): string {
  const { glow, tube: core } = NEON[kind];
  let top = '';
  if (number !== undefined) {
    const mark = numeral(roman(number), 150, READOUT_Y, core);
    top = readout(kind, Math.max(40, mark.width + 24), mark.markup);
  } else if (court && kind !== 'major' && kind !== 'back') {
    top = readout(kind, 40, emblem(kind, 150, READOUT_Y, glow, core));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${border(kind)}${top}</svg>`;
}
