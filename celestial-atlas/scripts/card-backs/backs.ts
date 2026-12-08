// Card backs for the Whimsical Cats, Traditional, Silver Age and Neon Circuit
// decks. Each back is built from a top half plus that half turned 180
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

/* ---------- The Whimsical Cats ---------- */

const CAT = { cream: '#fff9ef', paper: '#fbf1e4', ink: '#4a3428', rose: '#c07a72', blush: '#e8b4a6', butter: '#f2d48a', sage: '#a9b99a', ginger: '#e0a46a', gingerDeep: '#b8743e', sky: '#bcd2e6' };

/** A paw print pointing up at (x, y). */
const paw = (x: number, y: number, s: number, fill: string): string =>
  `<g fill="${fill}"><ellipse cx="${n(x)}" cy="${n(y + 2 * s)}" rx="${n(3.6 * s)}" ry="${n(3 * s)}"/>${[
    [-3.6, -2.4],
    [-1.3, -4.4],
    [1.3, -4.4],
    [3.6, -2.4],
  ]
    .map(([dx, dy]) => `<circle cx="${n(x + dx * s)}" cy="${n(y + dy * s)}" r="${n(1.3 * s)}"/>`)
    .join('')}</g>`;

/** A heart centred on (x, y). */
const heart = (x: number, y: number, s: number, fill: string): string =>
  `<path d="M${n(x)} ${n(y + 6 * s)} C${n(x - 9 * s)} ${n(y)} ${n(x - 6 * s)} ${n(y - 7 * s)} ${n(x)} ${n(y - 3 * s)} C${n(x + 6 * s)} ${n(y - 7 * s)} ${n(x + 9 * s)} ${n(y)} ${n(x)} ${n(y + 6 * s)} Z" fill="${fill}"/>`;

/** One cat curled asleep along the top of the medallion; its turned copy completes the pair. */
function curledCat(cx: number, cy: number): string {
  const ro = 50;
  const ri = 26;
  const a0 = (212 * Math.PI) / 180;
  const a1 = (326 * Math.PI) / 180;
  const at = (r: number, a: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [ox0, oy0] = at(ro, a0);
  const [ox1, oy1] = at(ro, a1);
  const [ix1, iy1] = at(ri, a1);
  const [ix0, iy0] = at(ri, a0);
  const body = `M${n(ox0)} ${n(oy0)} A${ro} ${ro} 0 0 1 ${n(ox1)} ${n(oy1)} L${n(ix1)} ${n(iy1)} A${ri} ${ri} 0 0 0 ${n(ix0)} ${n(iy0)} Z`;
  let stripes = '';
  for (const deg of [236, 258, 280, 302]) {
    const a = (deg * Math.PI) / 180;
    const [x0, y0] = at(ro - 2, a);
    const [x1, y1] = at(ro - 10, a + 0.05);
    stripes += `M${n(x0)} ${n(y0)} L${n(x1)} ${n(y1)}`;
  }
  const [hx, hy] = at(38, (340 * Math.PI) / 180);
  const head = `<circle cx="${n(hx)}" cy="${n(hy)}" r="15" fill="${CAT.ginger}" stroke="${CAT.ink}" stroke-width="1.4"/>
<path d="M${n(hx - 12)} ${n(hy - 7)} L${n(hx - 10)} ${n(hy - 22)} L${n(hx - 2)} ${n(hy - 13)} Z M${n(hx + 12)} ${n(hy - 7)} L${n(hx + 10)} ${n(hy - 22)} L${n(hx + 2)} ${n(hy - 13)} Z" fill="${CAT.ginger}" stroke="${CAT.ink}" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M${n(hx - 9)} ${n(hy - 9)} L${n(hx - 9)} ${n(hy - 16)} L${n(hx - 5)} ${n(hy - 12)} Z M${n(hx + 9)} ${n(hy - 9)} L${n(hx + 9)} ${n(hy - 16)} L${n(hx + 5)} ${n(hy - 12)} Z" fill="${CAT.blush}"/>
<path d="M${n(hx - 9)} ${n(hy)} q3 3 6 0 M${n(hx + 3)} ${n(hy)} q3 3 6 0" stroke="${CAT.ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M${n(hx - 1.6)} ${n(hy + 4)} h3.2 l-1.6 2 Z" fill="${CAT.rose}"/>
<circle cx="${n(hx - 9)}" cy="${n(hy + 6)}" r="2.6" fill="${CAT.blush}" opacity="0.8"/><circle cx="${n(hx + 9)}" cy="${n(hy + 6)}" r="2.6" fill="${CAT.blush}" opacity="0.8"/>`;
  const [tx, ty] = at(38, a0);
  const tail = `<path d="M${n(tx)} ${n(ty)} q-14 -2 -10 -18" stroke="${CAT.ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${n(tx)} ${n(ty)} q-14 -2 -10 -18" stroke="${CAT.ginger}" stroke-width="6.4" fill="none" stroke-linecap="round"/>`;
  return `<g><path d="${body}" fill="${CAT.ginger}" stroke="${CAT.ink}" stroke-width="1.4"/><path d="${stripes}" stroke="${CAT.gingerDeep}" stroke-width="2.6" stroke-linecap="round"/>${tail}${head}</g>`;
}

export function catBack(): string {
  // Paws point up and down in pairs; the tile is anchored so the turn maps
  // every up paw onto a down paw.
  const pawTile = def(
    'paws',
    `<pattern id="paws" x="10" y="2" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${CAT.cream}"/>${paw(7, 7, 0.9, CAT.blush)}<g transform="rotate(180 21 21)">${paw(21, 21, 0.9, CAT.blush)}</g></pattern>`,
  );
  let scallops = '';
  for (let x = 26; x <= 274; x += 12) scallops += `<circle cx="${x}" cy="26" r="4"/>`;
  for (let y = 38; y <= 236; y += 12) scallops += `<circle cx="26" cy="${y}" r="4"/><circle cx="274" cy="${y}" r="4"/>`;
  const half = `<g fill="${CAT.rose}" opacity="0.55">${scallops}</g>
${heart(48, 50, 1.4, CAT.rose)}${heart(252, 50, 1.4, CAT.rose)}
<path d="M150 82 A26 26 0 1 0 172 122 A20 20 0 1 1 150 82 Z" fill="${CAT.butter}" stroke="${CAT.ink}" stroke-width="1.3"/>
${[
  [108, 96, 4],
  [196, 92, 5],
  [124, 132, 3],
  [184, 138, 3.5],
]
  .map(([x, y, r]) => `<path d="${poly(starPoints(x, y, r, r * 0.42, 5), true)}" fill="${CAT.butter}" stroke="${CAT.ink}" stroke-width="0.9"/>`)
  .join('')}
<path d="M78 166 q8 -10 16 0 t16 0 M190 166 q8 -10 16 0 t16 0" stroke="${CAT.sage}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${CAT.rose}"/>
<rect x="9" y="9" width="282" height="462" rx="9" fill="${CAT.paper}"/>
<rect x="18" y="18" width="264" height="444" rx="7" fill="${pawTile}" stroke="${CAT.ink}" stroke-width="1.2"/>
${turned(half)}
<circle cx="150" cy="240" r="74" fill="${CAT.sky}" stroke="${CAT.ink}" stroke-width="1.4"/>
<circle cx="150" cy="240" r="66" fill="none" stroke="${CAT.cream}" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>
${turned(curledCat(150, 240))}
<circle cx="150" cy="240" r="9" fill="${CAT.rose}" stroke="${CAT.ink}" stroke-width="1.2"/><path d="M143 236 Q150 244 157 236 M143 244 Q150 236 157 244" stroke="${CAT.cream}" stroke-width="1" fill="none"/>`);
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
  cat: catBack,
  traditional: traditionalBack,
  comic: comicBack,
  techno: technoBack,
};
