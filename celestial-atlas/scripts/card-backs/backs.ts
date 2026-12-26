// The card back for the Silver Age deck. It is built from a top half plus that half turned 180 degrees (and centre pieces that are
// symmetric themselves), so a back looks the same either way up and never shows
// which way a card will come out.
// Background patterns are anchored so that they too survive the turn.
import { def, n, poly, radial, svgDoc, turned } from '../deck-kit/core.ts';

/** Points of a star with `count` points around (cx, cy). */
function starPoints(cx: number, cy: number, r: number, inner: number, count: number, offset = -Math.PI / 2): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i < count * 2; i++) {
    const a = (i / (count * 2)) * Math.PI * 2 + offset;
    const rr = i % 2 === 0 ? r : inner;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return p;
}

/* ---------- Silver Age ---------- */

const COMIC = { navy: '#12203f', blue: '#1c3f94', sky: '#3f6fd8', red: '#e2231a', yellow: '#ffd23f', cream: '#fff4d6', black: '#0b0b14' };

export function comicBack(): string {
  // Halftone dots on a square lattice through the card centre.
  const dots = def(
    'halftone',
    `<pattern id="halftone" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${COMIC.blue}"/><circle cx="5" cy="5" r="2.1" fill="${COMIC.sky}"/></pattern>`,
  );
  const fade = radial('fade', [
    [0, COMIC.blue, 1],
    [0.55, COMIC.blue, 0.85],
    [1, COMIC.blue, 0],
  ]);
  let speed = '';
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = 96 + (i % 3) * 10;
    speed += `M${n(150 + Math.cos(a) * r0)} ${n(240 + Math.sin(a) * r0)} L${n(150 + Math.cos(a) * 320)} ${n(240 + Math.sin(a) * 320)}`;
  }
  const boltPath = (x: number, y: number) =>
    poly(
      [
        [x, y],
        [x - 14, y + 30],
        [x - 2, y + 30],
        [x - 12, y + 58],
        [x + 16, y + 20],
        [x + 4, y + 20],
        [x + 12, y],
      ],
      true,
    );
  const half = `<path d="M18 70 L150 44 L282 70 V86 L150 60 L18 86 Z" fill="${COMIC.red}" stroke="${COMIC.black}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="${boltPath(66, 112)}" fill="${COMIC.yellow}" stroke="${COMIC.black}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="${boltPath(226, 112)}" fill="${COMIC.yellow}" stroke="${COMIC.black}" stroke-width="2.4" stroke-linejoin="round"/>
${[
  [118, 116, 5],
  [184, 120, 6],
  [150, 98, 4],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COMIC.black}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${COMIC.cream}"/>`)
  .join('')}`;
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${COMIC.black}"/>
<rect x="8" y="8" width="284" height="464" rx="8" fill="${COMIC.yellow}"/>
<rect x="16" y="16" width="268" height="448" rx="4" fill="${dots}" stroke="${COMIC.black}" stroke-width="3"/>
<g clip-path="url(#field)"><rect x="16" y="16" width="268" height="448" fill="${fade}"/><path d="${speed}" stroke="${COMIC.cream}" stroke-width="2" opacity="0.5"/></g>
${(() => {
  def('field', '<clipPath id="field"><rect x="16" y="16" width="268" height="448" rx="4"/></clipPath>');
  return '';
})()}
${turned(half)}
<path d="${poly(starPoints(150, 240, 104, 64, 16, 0), true)}" fill="${COMIC.red}" stroke="${COMIC.black}" stroke-width="3" stroke-linejoin="round"/>
<path d="${poly(starPoints(150, 240, 72, 46, 12, 0), true)}" fill="${COMIC.yellow}" stroke="${COMIC.black}" stroke-width="2.6" stroke-linejoin="round"/>
<circle cx="150" cy="240" r="40" fill="${COMIC.cream}" stroke="${COMIC.black}" stroke-width="3"/>
<path d="${poly(starPoints(150, 240, 30, 12, 8, 0), true)}" fill="${COMIC.red}" stroke="${COMIC.black}" stroke-width="2" stroke-linejoin="round"/>
<circle cx="150" cy="240" r="6" fill="${COMIC.yellow}" stroke="${COMIC.black}" stroke-width="2"/>`);
}

export const BACKS: Record<string, () => string> = {
  comic: comicBack,
};
