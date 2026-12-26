// Card backs for the Traditional, Silver Age and Neon Circuit decks. Each back is built from a top half plus that half turned 180
// degrees (and centre pieces that are symmetric themselves), so a back looks
// the same either way up and never shows which way a card will come out.
// Background patterns are anchored so that they too survive the turn.
import { def, linear, n, poly, radial, svgDoc, turned } from '../deck-kit/core.ts';
import { chamfer, glow } from '../neon-deck/lib.ts';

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

/* ---------- Traditional ---------- */

const TRAD = { wine: '#3a1620', deep: '#241014', gold: '#c9a227', goldPale: '#e6cf7a', cream: '#f0e6d2' };

/** A fleur-de-lis pointing up, centred on (x, y). */
function fleur(x: number, y: number, s: number): string {
  const d = `M${n(x)} ${n(y - 20 * s)} C${n(x + 7 * s)} ${n(y - 12 * s)} ${n(x + 6 * s)} ${n(y - 2 * s)} ${n(x + 2 * s)} ${n(y + 4 * s)} L${n(x - 2 * s)} ${n(y + 4 * s)} C${n(x - 6 * s)} ${n(y - 2 * s)} ${n(x - 7 * s)} ${n(y - 12 * s)} ${n(x)} ${n(y - 20 * s)} Z
M${n(x + 3 * s)} ${n(y + 2 * s)} C${n(x + 8 * s)} ${n(y - 14 * s)} ${n(x + 22 * s)} ${n(y - 6 * s)} ${n(x + 14 * s)} ${n(y + 4 * s)} C${n(x + 18 * s)} ${n(y - 4 * s)} ${n(x + 10 * s)} ${n(y - 6 * s)} ${n(x + 7 * s)} ${n(y + 4 * s)} Z
M${n(x - 3 * s)} ${n(y + 2 * s)} C${n(x - 8 * s)} ${n(y - 14 * s)} ${n(x - 22 * s)} ${n(y - 6 * s)} ${n(x - 14 * s)} ${n(y + 4 * s)} C${n(x - 18 * s)} ${n(y - 4 * s)} ${n(x - 10 * s)} ${n(y - 6 * s)} ${n(x - 7 * s)} ${n(y + 4 * s)} Z
M${n(x - 10 * s)} ${n(y + 4 * s)} H${n(x + 10 * s)} V${n(y + 8 * s)} H${n(x - 10 * s)} Z
M${n(x - 2 * s)} ${n(y + 8 * s)} L${n(x)} ${n(y + 16 * s)} L${n(x + 2 * s)} ${n(y + 8 * s)} Z`;
  return `<path d="${d}" fill="${TRAD.gold}" stroke="${TRAD.deep}" stroke-width="0.6"/>`;
}

/** A quarter rosette tucked into a corner (x, y); `sx`, `sy` give the direction inward. */
function cornerFleuron(x: number, y: number, sx: number, sy: number): string {
  let petals = '';
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * (Math.PI / 2);
    const px = x + sx * Math.cos(a) * 18;
    const py = y + sy * Math.sin(a) * 18;
    petals += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="7" ry="3" transform="rotate(${n((Math.atan2(sy * Math.sin(a), sx * Math.cos(a)) * 180) / Math.PI)} ${n(px)} ${n(py)})"/>`;
  }
  return `<g fill="${TRAD.gold}">${petals}<circle cx="${n(x)}" cy="${n(y)}" r="5"/></g><path d="M${n(x + sx * 30)} ${n(y)} A30 30 0 0 ${sx * sy > 0 ? 1 : 0} ${n(x)} ${n(y + sy * 30)}" fill="none" stroke="${TRAD.gold}" stroke-width="1"/>`;
}

export function traditionalBack(): string {
  // Diamond lattice turned about the card centre, which is one of its
  // lattice points, so the turn maps it onto itself.
  const lattice = def(
    'lattice',
    `<pattern id="lattice" x="6" y="0" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45 150 240)"><rect width="24" height="24" fill="${TRAD.wine}"/><path d="M0 0 H24 M0 0 V24" stroke="${TRAD.gold}" stroke-width="0.6" opacity="0.55"/><g fill="${TRAD.gold}" opacity="0.7"><circle cx="12" cy="9.5" r="1.6"/><circle cx="12" cy="14.5" r="1.6"/><circle cx="9.5" cy="12" r="1.6"/><circle cx="14.5" cy="12" r="1.6"/></g><circle cx="12" cy="12" r="1" fill="${TRAD.cream}"/></pattern>`,
  );
  const half = `${fleur(150, 96, 1.5)}
${cornerFleuron(34, 34, 1, 1)}${cornerFleuron(266, 34, -1, 1)}
<path d="M84 128 C100 112 120 140 132 120 M216 128 C200 112 180 140 168 120" stroke="${TRAD.gold}" stroke-width="1.4" fill="none"/>
<circle cx="84" cy="128" r="2.6" fill="${TRAD.gold}"/><circle cx="216" cy="128" r="2.6" fill="${TRAD.gold}"/>`;
  let petals = '';
  for (let i = 0; i < 8; i++) petals += `<ellipse cx="150" cy="220" rx="6" ry="16" transform="rotate(${i * 45} 150 240)"/>`;
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${TRAD.deep}"/>
<rect x="8" y="8" width="284" height="464" rx="9" fill="none" stroke="${TRAD.gold}" stroke-width="2"/>
<rect x="14" y="14" width="272" height="452" rx="6" fill="${lattice}" stroke="${TRAD.gold}" stroke-width="1"/>
<rect x="22" y="22" width="256" height="436" rx="4" fill="none" stroke="${TRAD.goldPale}" stroke-width="0.6"/>
${turned(half)}
<circle cx="150" cy="240" r="78" fill="${TRAD.deep}" stroke="${TRAD.gold}" stroke-width="2"/>
<circle cx="150" cy="240" r="70" fill="none" stroke="${TRAD.gold}" stroke-width="0.8" stroke-dasharray="2 4"/>
<path d="${poly(starPoints(150, 240, 64, 40, 16), true)}" fill="${TRAD.wine}" stroke="${TRAD.gold}" stroke-width="1.2"/>
<circle cx="150" cy="240" r="36" fill="${TRAD.deep}" stroke="${TRAD.gold}" stroke-width="1.4"/>
<g fill="${TRAD.gold}" opacity="0.95">${petals}</g>
<circle cx="150" cy="240" r="9" fill="${radial('gem', [
    [0, TRAD.cream],
    [1, TRAD.gold],
  ])}" stroke="${TRAD.deep}" stroke-width="1"/>`);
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

/* ---------- Neon Circuit ---------- */

const NEON = { bg: '#05070c', panel: '#0a1020', dim: '#1b2a40', cyan: '#4deeea', magenta: '#ff3df2', violet: '#8a5cff', white: '#effeff' };

export function technoBack(): string {
  const traces = [
    'M134 196 V160 L104 130 V64 H70',
    'M142 196 V150 L124 132 V96',
    'M150 196 V58',
    'M158 196 V150 L176 132 V96',
    'M166 196 V160 L196 130 V64 H230',
    'M118 212 H84 L60 188 V120',
    'M182 212 H216 L240 188 V120',
  ];
  const pads: [number, number][] = [
    [70, 64],
    [124, 96],
    [150, 58],
    [176, 96],
    [230, 64],
    [60, 120],
    [240, 120],
  ];
  const half = `<path d="${traces.join(' ')}" fill="none" stroke="${NEON.cyan}" stroke-width="1.3" filter="${glow()}"/>
<g fill="${NEON.bg}" stroke="${NEON.cyan}" stroke-width="1.3" filter="${glow()}">${pads.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>
<path d="M40 40 V70 M40 40 H70 M260 40 V70 M260 40 H230" stroke="${NEON.magenta}" stroke-width="2" fill="none" filter="${glow()}"/>
<g fill="${NEON.violet}" opacity="0.8">${[86, 102, 118, 182, 198, 214].map((x) => `<rect x="${x}" y="36" width="8" height="3"/>`).join('')}</g>`;
  let pins = '';
  for (let i = 0; i < 5; i++) {
    const o = -24 + i * 12;
    pins += `M${150 + o} 200 V192 M${150 + o} 280 V288 M110 ${240 + o} H102 M190 ${240 + o} H198`;
  }
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${NEON.bg}"/>
<path d="${chamfer(13, 13, 274, 454, 16)}" fill="none" stroke="${NEON.dim}" stroke-width="1"/>
<path d="${chamfer(20, 20, 260, 440, 12)}" fill="${linear('backfield', [
    [0, NEON.panel],
    [0.5, '#0e1630'],
    [1, NEON.panel],
  ])}" stroke="${NEON.cyan}" stroke-width="1.2" filter="${glow()}"/>
${turned(half)}
<circle cx="150" cy="240" r="84" fill="${radial('core', [
    [0, NEON.cyan, 0.22],
    [1, NEON.cyan, 0],
  ])}"/>
<circle cx="150" cy="240" r="70" fill="none" stroke="${NEON.violet}" stroke-width="1" stroke-dasharray="6 4" filter="${glow()}"/>
<path d="${pins}" stroke="${NEON.cyan}" stroke-width="1.6" filter="${glow()}"/>
<path d="${chamfer(110, 200, 80, 80, 12)}" fill="${NEON.bg}" stroke="${NEON.cyan}" stroke-width="1.8" filter="${glow()}"/>
<path d="${poly(starPoints(150, 240, 24, 10, 4, 0), true)}" fill="${NEON.magenta}" fill-opacity="0.3" stroke="${NEON.magenta}" stroke-width="1.4" filter="${glow()}"/>
<circle cx="150" cy="240" r="6" fill="${NEON.white}" filter="${glow('strong')}"/>`);
}

export const BACKS: Record<string, () => string> = {
  traditional: traditionalBack,
  comic: comicBack,
  techno: technoBack,
};
