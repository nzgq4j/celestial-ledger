// Shared drawing library for the Provençal tarot deck: palette, SVG helpers,
// the card frame and the Provençal scenery every card is built from.
// Coordinates are in the card's 300 × 480 space; the picture area is
// x 20–280, y 20–460.

export const W = 300;
export const H = 480;

export const C = {
  linen: '#f4ecdc',
  linenDark: '#e6d9bf',
  ink: '#4a4038',
  inkSoft: '#75665a',
  blue: '#2f4a78',
  blueMid: '#4d6fa3',
  sky: '#a9c8e3',
  skyPale: '#dbe8f1',
  sea: '#3f78a8',
  seaPale: '#7fa9cc',
  lavender: '#8b7bc0',
  lavenderDeep: '#5f4f96',
  lavenderPale: '#cbc1e4',
  ochre: '#d79a3b',
  ochreDeep: '#a96f22',
  sun: '#f2bf3c',
  sunPale: '#f9df8e',
  terracotta: '#b8583a',
  terracottaPale: '#dc8a6a',
  rose: '#e0938c',
  olive: '#6d7a3c',
  oliveDeep: '#4b5527',
  sage: '#a5ae7c',
  sagePale: '#c9cfa6',
  cypress: '#2f4a33',
  cypressLight: '#4b6b45',
  wheat: '#e5c46f',
  stone: '#ebdfc6',
  stoneShade: '#cdb994',
  white: '#fcf8f0',
  night: '#27335e',
  nightDeep: '#151c3b',
  bone: '#efe6d2',
  shadow: 'rgba(74,64,56,0.18)',
} as const;

export const SKIN = ['#f3d6b8', '#e2b48c', '#b97c52', '#8a5536'] as const;
export const HAIR = ['#3b2a20', '#7a4a26', '#c99a52', '#1f1a18', '#9a9086'] as const;

/** Round to one decimal so the files stay small. */
export const n = (v: number): string => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};

/** Points as an SVG points / path list. */
export const pts = (list: readonly (readonly [number, number])[]): string =>
  list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

/** A deterministic random generator, so every build draws the same cards. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/* ---------- Definitions collected per card ---------- */

let defs = new Map<string, string>();

/** Register a <defs> entry once per card and return its url(). */
export function def(id: string, markup: string): string {
  if (!defs.has(id)) defs.set(id, markup);
  return `url(#${id})`;
}

export function linear(id: string, stops: readonly [number, string][], vertical = true): string {
  const dir = vertical ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0"';
  return def(
    id,
    `<linearGradient id="${id}" ${dir}>${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`,
  );
}

export function radial(id: string, stops: readonly [number, string, number?][]): string {
  return def(
    id,
    `<radialGradient id="${id}">${stops
      .map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`)
      .join('')}</radialGradient>`,
  );
}

/* ---------- The card frame ---------- */

export interface CardSpec {
  /** Roman numeral or pip count shown in the top cartouche; empty for none. */
  label: string;
  body: string;
  /** Markup drawn above the frame, such as a court card's suit badge. */
  top?: string;
}

/** Wrap a picture in the deck's printed-fabric frame. */
export function card(spec: CardSpec): string {
  const pattern = def(
    'indienne',
    `<pattern id="indienne" width="18" height="18" patternUnits="userSpaceOnUse">
<rect width="18" height="18" fill="${C.blue}"/>
<g transform="translate(9 9)" fill="${C.ochre}"><circle r="1.6"/><ellipse cx="0" cy="-3.6" rx="1.5" ry="2.4"/><ellipse cx="0" cy="3.6" rx="1.5" ry="2.4"/><ellipse cx="-3.6" cy="0" rx="2.4" ry="1.5"/><ellipse cx="3.6" cy="0" rx="2.4" ry="1.5"/></g>
<circle cx="9" cy="9" r="1" fill="${C.terracotta}"/>
<g fill="${C.linen}" opacity="0.85"><circle cx="0" cy="0" r="1.2"/><circle cx="18" cy="0" r="1.2"/><circle cx="0" cy="18" r="1.2"/><circle cx="18" cy="18" r="1.2"/></g>
</pattern>`,
  );
  def('pic', `<clipPath id="pic"><rect x="20" y="20" width="260" height="440" rx="7"/></clipPath>`);
  const body = spec.body;
  const label = spec.label
    ? `<g><rect x="${n(150 - cartoucheWidth(spec.label) / 2)}" y="7" width="${n(cartoucheWidth(spec.label))}" height="25" rx="12.5" fill="${C.linen}" stroke="${C.ochreDeep}" stroke-width="1.4"/>
<text x="150" y="25" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="15" font-weight="700" letter-spacing="1.2" fill="${C.ink}">${spec.label}</text></g>`
    : '';
  const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${[...defs.values()].join('')}</defs>
<rect width="${W}" height="${H}" rx="12" fill="${pattern}"/>
<rect x="13" y="13" width="274" height="454" rx="10" fill="${C.linen}"/>
<rect x="15.5" y="15.5" width="269" height="449" rx="9" fill="none" stroke="${C.ochre}" stroke-width="1"/>
<g clip-path="url(#pic)"><rect x="20" y="20" width="260" height="440" fill="${C.linen}"/>${body}</g>
<rect x="20" y="20" width="260" height="440" rx="7" fill="none" stroke="${C.ink}" stroke-width="1.3"/>
${label}${spec.top ?? ''}
</svg>`;
  defs = new Map();
  return out
    .split('\n')
    .map((l) => l.trim())
    .join('');
}

const cartoucheWidth = (label: string): number => Math.max(44, 22 + label.length * 11);

/** Start a new card: clears definitions left over from a failed build. */
export function begin(): void {
  defs = new Map();
}

/* ---------- Sky and light ---------- */

export type SkyKind = 'day' | 'warm' | 'dusk' | 'night' | 'storm' | 'dawn' | 'pale' | 'mistral';

const SKIES: Record<SkyKind, [number, string][]> = {
  day: [
    [0, '#8fb8dd'],
    [0.7, '#cfe1ee'],
    [1, '#f3ead7'],
  ],
  warm: [
    [0, '#9cc2e0'],
    [0.6, '#f2dfb2'],
    [1, '#f6e3b8'],
  ],
  dusk: [
    [0, '#5d5a96'],
    [0.5, '#c88a9a'],
    [1, '#f2c27d'],
  ],
  night: [
    [0, C.nightDeep],
    [0.7, C.night],
    [1, '#4a4f83'],
  ],
  storm: [
    [0, '#3d3f5c'],
    [0.6, '#6c6c8a'],
    [1, '#a9a2b6'],
  ],
  dawn: [
    [0, '#a6b9df'],
    [0.6, '#f2cdb8'],
    [1, '#f7e2c0'],
  ],
  pale: [
    [0, '#e9eef0'],
    [1, '#f4ecdc'],
  ],
  mistral: [
    [0, '#b9c3dc'],
    [0.7, '#dfe2ec'],
    [1, '#efe9e0'],
  ],
};

export function sky(kind: SkyKind, bottom = 460): string {
  return `<rect x="20" y="20" width="260" height="${n(bottom - 20)}" fill="${linear(`sky-${kind}`, SKIES[kind])}"/>`;
}

/** Folk-art sun with a face, as on Provençal faience. */
export function sun(cx: number, cy: number, r: number, face = true): string {
  const rays: string[] = [];
  const count = 16;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const long = i % 2 === 0;
    const r1 = r * 1.08;
    const r2 = r * (long ? 1.75 : 1.45);
    const w = long ? 0.13 : 0.1;
    const p = [
      [cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1],
      [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2],
      [cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1],
    ] as const;
    rays.push(`<polygon points="${pts(p)}" fill="${long ? C.sun : C.ochre}"/>`);
  }
  const glow = radial('sunglow', [
    [0, C.sunPale, 0.9],
    [1, C.sunPale, 0],
  ]);
  return `<g><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 2.6)}" fill="${glow}"/>${rays.join('')}<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="${n(Math.max(1, r * 0.06))}"/>${face ? sunFace(cx, cy, r) : ''}</g>`;
}

function sunFace(cx: number, cy: number, r: number): string {
  const e = r * 0.32;
  const sw = n(Math.max(0.8, r * 0.06));
  return `<g fill="none" stroke="${C.ochreDeep}" stroke-width="${sw}" stroke-linecap="round">
<path d="M${n(cx - e - r * 0.14)} ${n(cy - r * 0.12)} q${n(r * 0.14)} ${n(-r * 0.14)} ${n(r * 0.28)} 0"/>
<path d="M${n(cx + e - r * 0.14)} ${n(cy - r * 0.12)} q${n(r * 0.14)} ${n(-r * 0.14)} ${n(r * 0.28)} 0"/>
<path d="M${n(cx - r * 0.3)} ${n(cy + r * 0.3)} q${n(r * 0.3)} ${n(r * 0.25)} ${n(r * 0.6)} 0"/></g>
<circle cx="${n(cx - r * 0.52)}" cy="${n(cy + r * 0.14)}" r="${n(r * 0.13)}" fill="${C.terracottaPale}" opacity="0.7"/>
<circle cx="${n(cx + r * 0.52)}" cy="${n(cy + r * 0.14)}" r="${n(r * 0.13)}" fill="${C.terracottaPale}" opacity="0.7"/>`;
}

/** Crescent moon with a sleeping face, facing left. */
export function moon(cx: number, cy: number, r: number, face = true): string {
  const glow = radial('moonglow', [
    [0, '#f7f0d8', 0.55],
    [1, '#f7f0d8', 0],
  ]);
  // Crescent open to the right: outer half-circle on the left, shallower inner arc back.
  const path = `M${n(cx)} ${n(cy - r)} A${n(r)} ${n(r)} 0 0 0 ${n(cx)} ${n(cy + r)} A${n(r * 0.45)} ${n(r)} 0 0 1 ${n(cx)} ${n(cy - r)} Z`;
  const f = face
    ? `<circle cx="${n(cx - r * 0.72)}" cy="${n(cy - r * 0.12)}" r="${n(Math.max(0.8, r * 0.07))}" fill="${C.ochreDeep}"/><circle cx="${n(cx - r * 0.7)}" cy="${n(cy + r * 0.2)}" r="${n(r * 0.1)}" fill="${C.terracottaPale}" opacity="0.6"/>`
    : '';
  return `<g><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 2.2)}" fill="${glow}"/><path d="${path}" fill="#f6e7b4" stroke="${C.ochreDeep}" stroke-width="${n(Math.max(1, r * 0.05))}"/>${f}</g>`;
}

export function star(cx: number, cy: number, r: number, points = 8, fill: string = C.sunPale, inner = 0.42): string {
  const p: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return `<polygon points="${pts(p)}" fill="${fill}"/>`;
}

export function stars(seed: number, count: number, y0 = 26, y1 = 230): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 28 + r() * 244;
    const y = y0 + r() * (y1 - y0);
    out += r() < 0.3 ? star(x, y, 2.6 + r() * 2, 4, '#f7ecc4') : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.7 + r() * 0.9)}" fill="#f7ecc4" opacity="${n(0.5 + r() * 0.5)}"/>`;
  }
  return out;
}

export function cloud(cx: number, cy: number, s: number, fill: string = C.white, opacity = 0.9): string {
  return `<g fill="${fill}" opacity="${opacity}"><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(26 * s)}" ry="${n(9 * s)}"/><circle cx="${n(cx - 9 * s)}" cy="${n(cy - 5 * s)}" r="${n(9 * s)}"/><circle cx="${n(cx + 6 * s)}" cy="${n(cy - 8 * s)}" r="${n(11 * s)}"/></g>`;
}

/** The mistral: curling wind lines. */
export function wind(x: number, y: number, s: number, color: string = C.white): string {
  return `<g fill="none" stroke="${color}" stroke-width="${n(2 * s)}" stroke-linecap="round" opacity="0.85"><path d="M${n(x)} ${n(y)} h${n(46 * s)} q${n(12 * s)} 0 ${n(12 * s)} ${n(-9 * s)} q0 ${n(-8 * s)} ${n(-8 * s)} ${n(-8 * s)} q${n(-6 * s)} 0 ${n(-6 * s)} ${n(6 * s)}"/><path d="M${n(x + 14 * s)} ${n(y + 10 * s)} h${n(52 * s)}"/></g>`;
}

/* ---------- Land ---------- */

/** Soft rolling hills from x 20 to 280 with a top line around `y`. */
export function hills(y: number, color: string, seed: number, amp = 14, bottom = 460): string {
  const r = rng(seed);
  let d = `M20 ${n(bottom)} L20 ${n(y + (r() - 0.5) * amp)}`;
  const steps = 5;
  for (let i = 1; i <= steps; i++) {
    const x = 20 + (260 * i) / steps;
    const cx = x - 130 / steps;
    d += ` Q${n(cx)} ${n(y - amp * (0.4 + r()))} ${n(x)} ${n(y + (r() - 0.5) * amp)}`;
  }
  d += ` L280 ${n(bottom)} Z`;
  return `<path d="${d}" fill="${color}"/>`;
}

/** The Alpilles: pale limestone ridges with jagged tops. */
export function alpilles(y: number, seed: number, color: string = '#c9c3d6', shade: string = '#b0a8c4'): string {
  const r = rng(seed);
  let d = `M20 ${n(y + 30)} L20 ${n(y + 8)}`;
  let x = 20;
  while (x < 280) {
    x += 12 + r() * 22;
    d += ` L${n(Math.min(x, 280))} ${n(y - r() * 26)}`;
    x += 6 + r() * 12;
    d += ` L${n(Math.min(x, 280))} ${n(y + 4 + r() * 10)}`;
  }
  d += ` L280 ${n(y + 30)} Z`;
  return `<path d="${d}" fill="${color}"/><path d="${d}" fill="none" stroke="${shade}" stroke-width="1"/>`;
}

/** Rows of lavender running to the horizon. */
export function lavenderField(horizon: number, bottom = 460, rows = 9, vx = 150): string {
  let out = `<rect x="20" y="${n(horizon)}" width="260" height="${n(bottom - horizon)}" fill="#8a8a5a"/>`;
  const span = 520;
  for (let i = 0; i < rows; i++) {
    const x0 = 150 - span / 2 + (span * i) / rows;
    const x1 = x0 + (span / rows) * 0.62;
    out += `<polygon points="${pts([
      [vx - 2 + (i - rows / 2) * 1.2, horizon],
      [vx + 2 + (i - rows / 2) * 1.2, horizon],
      [x1, bottom],
      [x0, bottom],
    ])}" fill="${i % 2 ? C.lavender : C.lavenderDeep}"/>`;
  }
  // flower heads along the nearest rows
  const r = rng(horizon * 7 + rows);
  for (let k = 0; k < 70; k++) {
    const t = Math.pow(r(), 0.6);
    const y = horizon + 6 + t * (bottom - horizon - 6);
    const i = Math.floor(r() * rows);
    const x0 = 150 - span / 2 + (span * i) / rows;
    const xb = x0 + (span / rows) * 0.31;
    const x = vx + (xb - vx) * ((y - horizon) / (bottom - horizon)) + (r() - 0.5) * 6 * t;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.8 + t * 1.6)}" ry="${n(1.6 + t * 3.2)}" fill="${r() < 0.5 ? '#a596d6' : '#7363ac'}"/>`;
  }
  return out;
}

/** A field of sunflowers, larger toward the front. */
export function sunflowerField(horizon: number, seed: number, bottom = 460): string {
  let out = `<rect x="20" y="${n(horizon)}" width="260" height="${n(bottom - horizon)}" fill="#7d8a3e"/>`;
  const r = rng(seed);
  const rows = 7;
  for (let row = 0; row < rows; row++) {
    const t = (row + 1) / rows;
    const y = horizon + 4 + Math.pow(t, 1.6) * (bottom - horizon - 4);
    const size = 2 + t * 9;
    const step = size * 2.4;
    for (let x = 18 + (row % 2) * step * 0.5; x < 284; x += step) {
      const jx = x + (r() - 0.5) * size * 0.6;
      out += sunflower(jx, y, size);
    }
  }
  return out;
}

export function sunflower(x: number, y: number, size: number): string {
  if (size < 4) return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(size)}" fill="${C.sun}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(size * 0.4)}" fill="#6b4422"/>`;
  // One shared flower head per card, placed with <use> to keep files small.
  let petals = '';
  for (let i = 0; i < 12; i++) {
    petals += `<ellipse cx="0" cy="-6.2" rx="2.2" ry="4.2" transform="rotate(${i * 30})"/>`;
  }
  def(
    'sunflower-head',
    `<g id="sunflower-head"><path d="M0 0 v18" stroke="${C.olive}" stroke-width="1.8"/><g fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="0.4">${petals}</g><circle r="4.2" fill="#6b4422"/><circle cx="-1" cy="-1" r="1.6" fill="#8a5a2e"/></g>`,
  );
  return `<use href="#sunflower-head" transform="translate(${n(x)} ${n(y)}) scale(${n(size / 10)})"/>`;
}

export function wheatField(horizon: number, seed: number, bottom = 460): string {
  let out = `<rect x="20" y="${n(horizon)}" width="260" height="${n(bottom - horizon)}" fill="${linear('wheat', [
    [0, '#e9cf82'],
    [1, C.ochre],
  ])}"/>`;
  const r = rng(seed);
  for (let k = 0; k < 90; k++) {
    const t = r();
    const y = horizon + 4 + t * (bottom - horizon);
    const x = 22 + r() * 256;
    const h = 3 + t * 10;
    out += `<path d="M${n(x)} ${n(y)} q${n(1.5)} ${n(-h / 2)} ${n((r() - 0.5) * 3)} ${n(-h)}" stroke="${r() < 0.5 ? C.ochreDeep : '#c7953f'}" stroke-width="${n(0.6 + t * 0.8)}" fill="none"/>`;
  }
  return out;
}

export function grass(horizon: number, color: string = '#9aa36a', bottom = 460): string {
  return `<rect x="20" y="${n(horizon)}" width="260" height="${n(bottom - horizon)}" fill="${color}"/>`;
}

export function sea(horizon: number, bottom = 460): string {
  let out = `<rect x="20" y="${n(horizon)}" width="260" height="${n(bottom - horizon)}" fill="${linear('sea', [
    [0, C.seaPale],
    [1, C.sea],
  ])}"/>`;
  for (let i = 0; i < 7; i++) {
    const y = horizon + 6 + i * i * 2.4;
    const amp = 1 + i * 0.5;
    let d = `M20 ${n(y)}`;
    for (let x = 20; x < 280; x += 14 + i * 2) d += ` q${n(4 + i)} ${n(-amp)} ${n(7 + i)} 0 t${n(7 + i)} 0`;
    out += `<path d="${d}" fill="none" stroke="${C.white}" stroke-width="${n(0.6 + i * 0.12)}" opacity="0.6"/>`;
  }
  return out;
}

export function water(x: number, y: number, w: number, h: number): string {
  let out = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w / 2)}" ry="${n(h / 2)}" fill="${C.seaPale}" stroke="${C.sea}" stroke-width="1"/>`;
  for (let i = 1; i <= 3; i++) out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n((w / 2) * (i / 4))}" ry="${n((h / 2) * (i / 4))}" fill="none" stroke="${C.white}" stroke-width="0.8" opacity="0.7"/>`;
  return out;
}

export function path(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, color: string = '#e4d3ad'): string {
  return `<polygon points="${pts([
    [x0 - w0 / 2, y0],
    [x0 + w0 / 2, y0],
    [x1 + w1 / 2, y1],
    [x1 - w1 / 2, y1],
  ])}" fill="${color}"/>`;
}

/* ---------- Trees and buildings ---------- */

export function cypress(x: number, base: number, h: number, w = h * 0.2): string {
  return `<g><path d="M${n(x)} ${n(base - h)} C${n(x + w * 0.7)} ${n(base - h * 0.6)} ${n(x + w * 0.6)} ${n(base - h * 0.15)} ${n(x + w * 0.25)} ${n(base)} L${n(x - w * 0.25)} ${n(base)} C${n(x - w * 0.6)} ${n(base - h * 0.15)} ${n(x - w * 0.7)} ${n(base - h * 0.6)} ${n(x)} ${n(base - h)} Z" fill="${C.cypress}"/><path d="M${n(x)} ${n(base - h * 0.9)} C${n(x + w * 0.35)} ${n(base - h * 0.55)} ${n(x + w * 0.3)} ${n(base - h * 0.2)} ${n(x + w * 0.1)} ${n(base - h * 0.04)}" fill="none" stroke="${C.cypressLight}" stroke-width="${n(Math.max(0.8, w * 0.12))}"/></g>`;
}

export function oliveTree(x: number, base: number, s: number, seed = 1): string {
  const r = rng(seed);
  let leaves = '';
  const blobs: [number, number, number][] = [
    [0, -62, 22],
    [-22, -52, 18],
    [22, -54, 18],
    [-12, -72, 16],
    [14, -74, 15],
    [0, -46, 16],
  ];
  for (const [dx, dy, rr] of blobs) leaves += `<circle cx="${n(x + dx * s)}" cy="${n(base + dy * s)}" r="${n(rr * s)}" fill="${C.sage}"/>`;
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 30;
    const lx = x + Math.cos(a) * d * s;
    const ly = base + (-60 + Math.sin(a) * d * 0.6) * s;
    leaves += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(1.2 * s)}" ry="${n(3.4 * s)}" fill="${r() < 0.5 ? C.olive : C.sagePale}" transform="rotate(${n(r() * 180)} ${n(lx)} ${n(ly)})"/>`;
  }
  const trunk = `<path d="M${n(x - 6 * s)} ${n(base)} C${n(x - 2 * s)} ${n(base - 14 * s)} ${n(x - 9 * s)} ${n(base - 26 * s)} ${n(x - 3 * s)} ${n(base - 44 * s)} L${n(x + 3 * s)} ${n(base - 44 * s)} C${n(x + 8 * s)} ${n(base - 28 * s)} ${n(x + 2 * s)} ${n(base - 14 * s)} ${n(x + 7 * s)} ${n(base)} Z" fill="#7a6248"/><path d="M${n(x)} ${n(base - 30 * s)} l${n(-14 * s)} ${n(-16 * s)} M${n(x + 1 * s)} ${n(base - 34 * s)} l${n(13 * s)} ${n(-14 * s)}" stroke="#7a6248" stroke-width="${n(3 * s)}" stroke-linecap="round"/>`;
  return `<g><ellipse cx="${n(x)}" cy="${n(base)}" rx="${n(18 * s)}" ry="${n(3 * s)}" fill="${C.shadow}"/>${trunk}${leaves}</g>`;
}

/** A mas: ochre farmhouse with a tiled roof and blue shutters. */
export function mas(x: number, base: number, s: number, wall: string = '#e8c58c'): string {
  const w = 70 * s;
  const h = 34 * s;
  const roof = 16 * s;
  const l = x - w / 2;
  return `<g><rect x="${n(l)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${wall}"/>
<polygon points="${pts([
    [l - 4 * s, base - h],
    [x, base - h - roof],
    [l + w + 4 * s, base - h],
  ])}" fill="${C.terracotta}"/>
<path d="M${n(l)} ${n(base - h - 1 * s)} L${n(x)} ${n(base - h - roof + 3 * s)} L${n(l + w)} ${n(base - h - 1 * s)}" fill="none" stroke="${C.terracottaPale}" stroke-width="${n(1.2 * s)}"/>
<rect x="${n(x - 5 * s)}" y="${n(base - 16 * s)}" width="${n(10 * s)}" height="${n(16 * s)}" fill="#6f4a2e"/>
${[l + 9 * s, l + w - 19 * s]
  .map(
    (wx) =>
      `<rect x="${n(wx)}" y="${n(base - h + 8 * s)}" width="${n(10 * s)}" height="${n(11 * s)}" fill="#3b4a5e"/><rect x="${n(wx - 4 * s)}" y="${n(base - h + 8 * s)}" width="${n(4 * s)}" height="${n(11 * s)}" fill="${C.blueMid}"/><rect x="${n(wx + 10 * s)}" y="${n(base - h + 8 * s)}" width="${n(4 * s)}" height="${n(11 * s)}" fill="${C.blueMid}"/>`,
  )
  .join('')}
<rect x="${n(x + w / 2 - 2 * s)}" y="${n(base - h - roof * 0.5 - 8 * s)}" width="${n(6 * s)}" height="${n(10 * s)}" fill="${C.stoneShade}"/></g>`;
}

/** A perched village: houses climbing to a church tower. */
export function village(x: number, base: number, s: number): string {
  const houses: [number, number, number, number, string][] = [
    [-40, 0, 22, 16, '#ead2a4'],
    [-20, -8, 20, 18, '#e3bf86'],
    [0, -14, 22, 20, '#efdcb6'],
    [20, -6, 20, 16, '#dfb67e'],
    [38, 2, 18, 14, '#ead2a4'],
  ];
  let out = '';
  for (const [dx, dy, w, h, c] of houses) {
    const hx = x + dx * s;
    const hy = base + dy * s;
    out += `<rect x="${n(hx - (w * s) / 2)}" y="${n(hy - h * s)}" width="${n(w * s)}" height="${n(h * s)}" fill="${c}"/><polygon points="${pts([
      [hx - (w * s) / 2 - 1.5 * s, hy - h * s],
      [hx + (w * s) / 2 + 1.5 * s, hy - h * s],
      [hx + (w * s) / 2 - 2 * s, hy - h * s - 5 * s],
      [hx - (w * s) / 2 + 2 * s, hy - h * s - 5 * s],
    ])}" fill="${C.terracotta}"/><rect x="${n(hx - 2 * s)}" y="${n(hy - h * s + 5 * s)}" width="${n(4 * s)}" height="${n(5 * s)}" fill="${C.blueMid}"/>`;
  }
  out += `<rect x="${n(x - 5 * s)}" y="${n(base - 52 * s)}" width="${n(10 * s)}" height="${n(40 * s)}" fill="#e9d6ad"/><polygon points="${pts([
    [x - 6 * s, base - 52 * s],
    [x + 6 * s, base - 52 * s],
    [x, base - 62 * s],
  ])}" fill="${C.terracotta}"/><rect x="${n(x - 2 * s)}" y="${n(base - 46 * s)}" width="${n(4 * s)}" height="${n(6 * s)}" fill="#3b4a5e"/>`;
  return `<g>${out}</g>`;
}

/** A Provençal bell tower with its wrought-iron bell cage. */
export function belltower(x: number, base: number, s: number): string {
  const w = 34 * s;
  const h = 150 * s;
  const top = base - h;
  return `<g><rect x="${n(x - w / 2)}" y="${n(top)}" width="${n(w)}" height="${n(h)}" fill="${C.stone}"/>
<g stroke="${C.stoneShade}" stroke-width="${n(0.8 * s)}">${Array.from({ length: 9 }, (_, i) => `<line x1="${n(x - w / 2)}" y1="${n(top + 16 * s * (i + 1))}" x2="${n(x + w / 2)}" y2="${n(top + 16 * s * (i + 1))}"/>`).join('')}</g>
<rect x="${n(x - 6 * s)}" y="${n(top + 22 * s)}" width="${n(12 * s)}" height="${n(18 * s)}" rx="${n(6 * s)}" fill="#3b4a5e"/>
<rect x="${n(x - 5 * s)}" y="${n(top + 70 * s)}" width="${n(10 * s)}" height="${n(14 * s)}" rx="${n(5 * s)}" fill="#3b4a5e"/>
<g fill="none" stroke="#2a2a33" stroke-width="${n(1.6 * s)}"><path d="M${n(x - w / 2 + 2 * s)} ${n(top)} C${n(x - w / 2)} ${n(top - 22 * s)} ${n(x - 8 * s)} ${n(top - 34 * s)} ${n(x)} ${n(top - 40 * s)} C${n(x + 8 * s)} ${n(top - 34 * s)} ${n(x + w / 2)} ${n(top - 22 * s)} ${n(x + w / 2 - 2 * s)} ${n(top)}"/><path d="M${n(x)} ${n(top)} V${n(top - 48 * s)}"/><path d="M${n(x - 10 * s)} ${n(top - 8 * s)} q${n(10 * s)} ${n(-14 * s)} ${n(20 * s)} 0"/></g>
<path d="M${n(x - 6 * s)} ${n(top - 10 * s)} q${n(6 * s)} ${n(-14 * s)} ${n(12 * s)} 0 Z" fill="${C.ochreDeep}"/></g>`;
}

/** A stone windmill with four sails, rotated by `turn` degrees. */
export function windmill(x: number, base: number, s: number, turn = 20): string {
  const top = base - 80 * s;
  const hub: [number, number] = [x, top + 6 * s];
  let sails = '';
  for (let i = 0; i < 4; i++) {
    const a = turn + i * 90;
    sails += `<g transform="rotate(${a} ${n(hub[0])} ${n(hub[1])})"><rect x="${n(hub[0] - 1.2 * s)}" y="${n(hub[1] - 66 * s)}" width="${n(2.4 * s)}" height="${n(66 * s)}" fill="#6f4a2e"/><rect x="${n(hub[0] + 1.2 * s)}" y="${n(hub[1] - 62 * s)}" width="${n(12 * s)}" height="${n(48 * s)}" fill="${C.white}" stroke="#8a6a4a" stroke-width="${n(0.7 * s)}"/>${[0, 1, 2, 3].map((k) => `<line x1="${n(hub[0] + 1.2 * s)}" y1="${n(hub[1] - 62 * s + k * 12 * s)}" x2="${n(hub[0] + 13.2 * s)}" y2="${n(hub[1] - 62 * s + k * 12 * s)}" stroke="#8a6a4a" stroke-width="${n(0.5 * s)}"/>`).join('')}</g>`;
  }
  return `<g><polygon points="${pts([
    [x - 20 * s, base],
    [x + 20 * s, base],
    [x + 15 * s, top + 6 * s],
    [x - 15 * s, top + 6 * s],
  ])}" fill="${C.stone}"/><path d="M${n(x - 17 * s)} ${n(top + 8 * s)} Q${n(x)} ${n(top - 18 * s)} ${n(x + 17 * s)} ${n(top + 8 * s)} Z" fill="#8a6a4a"/><rect x="${n(x - 5 * s)}" y="${n(base - 18 * s)}" width="${n(10 * s)}" height="${n(18 * s)}" rx="${n(5 * s)}" fill="#6f4a2e"/><rect x="${n(x - 3 * s)}" y="${n(top + 22 * s)}" width="${n(6 * s)}" height="${n(8 * s)}" fill="#3b4a5e"/>${sails}<circle cx="${n(hub[0])}" cy="${n(hub[1])}" r="${n(3 * s)}" fill="#3a2a1e"/></g>`;
}

/** A village fountain: round basin, column and four spouts. */
export function fountain(x: number, base: number, s: number): string {
  return `<g><ellipse cx="${n(x)}" cy="${n(base)}" rx="${n(48 * s)}" ry="${n(10 * s)}" fill="${C.stoneShade}"/>
<rect x="${n(x - 48 * s)}" y="${n(base - 18 * s)}" width="${n(96 * s)}" height="${n(18 * s)}" fill="${C.stone}"/>
<ellipse cx="${n(x)}" cy="${n(base - 18 * s)}" rx="${n(48 * s)}" ry="${n(10 * s)}" fill="${C.seaPale}" stroke="${C.stoneShade}" stroke-width="${n(2 * s)}"/>
<rect x="${n(x - 6 * s)}" y="${n(base - 60 * s)}" width="${n(12 * s)}" height="${n(42 * s)}" fill="${C.stone}" stroke="${C.stoneShade}" stroke-width="${n(0.8 * s)}"/>
<ellipse cx="${n(x)}" cy="${n(base - 60 * s)}" rx="${n(14 * s)}" ry="${n(4 * s)}" fill="${C.stoneShade}"/>
<g fill="none" stroke="${C.sea}" stroke-width="${n(1.6 * s)}" stroke-linecap="round"><path d="M${n(x - 6 * s)} ${n(base - 46 * s)} q${n(-14 * s)} ${n(2 * s)} ${n(-18 * s)} ${n(22 * s)}"/><path d="M${n(x + 6 * s)} ${n(base - 46 * s)} q${n(14 * s)} ${n(2 * s)} ${n(18 * s)} ${n(22 * s)}"/></g></g>`;
}

/** A round Romanesque arch, from the ground up. */
export function arch(x: number, base: number, w: number, h: number, fill: string = C.stone, inner = '#d9c9a6'): string {
  const t = w * 0.16;
  return `<g><path d="M${n(x - w / 2)} ${n(base)} V${n(base - h + w / 2)} A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w / 2)} ${n(base - h + w / 2)} V${n(base)} H${n(x + w / 2 - t)} V${n(base - h + w / 2)} A${n(w / 2 - t)} ${n(w / 2 - t)} 0 0 0 ${n(x - w / 2 + t)} ${n(base - h + w / 2)} V${n(base)} Z" fill="${fill}" stroke="${C.stoneShade}" stroke-width="1"/><path d="M${n(x - w / 2 + t)} ${n(base)} V${n(base - h + w / 2)} A${n(w / 2 - t)} ${n(w / 2 - t)} 0 0 1 ${n(x + w / 2 - t)} ${n(base - h + w / 2)} V${n(base)} Z" fill="${inner}" opacity="0.35"/></g>`;
}

export function column(x: number, base: number, h: number, w: number, fill: string = C.stone): string {
  return `<g><rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${C.stoneShade}" stroke-width="1"/><rect x="${n(x - w / 2 - 3)}" y="${n(base - h - 6)}" width="${n(w + 6)}" height="6" fill="${C.stoneShade}"/><rect x="${n(x - w / 2 - 3)}" y="${n(base - 5)}" width="${n(w + 6)}" height="5" fill="${C.stoneShade}"/>${[0.3, 0.5, 0.7].map((k) => `<line x1="${n(x - w / 2 + w * k)}" y1="${n(base - h + 2)}" x2="${n(x - w / 2 + w * k)}" y2="${n(base - 6)}" stroke="${C.stoneShade}" stroke-width="0.8"/>`).join('')}</g>`;
}

/** A sprig of lavender, stem from (x, y) leaning by `lean`. */
export function lavenderSprig(x: number, y: number, len: number, lean = 0): string {
  const tx = x + lean;
  const ty = y - len;
  let buds = '';
  for (let i = 0; i < 6; i++) {
    const t = 0.55 + i * 0.08;
    const bx = x + (tx - x) * t;
    const by = y + (ty - y) * t;
    buds += `<ellipse cx="${n(bx - 1.6)}" cy="${n(by)}" rx="1.4" ry="2.4" fill="${C.lavender}"/><ellipse cx="${n(bx + 1.6)}" cy="${n(by)}" rx="1.4" ry="2.4" fill="${C.lavenderDeep}"/>`;
  }
  return `<g><path d="M${n(x)} ${n(y)} L${n(tx)} ${n(ty)}" stroke="${C.olive}" stroke-width="1.1"/>${buds}</g>`;
}

/** An olive branch with leaves and a few fruit. */
export function oliveBranch(x0: number, y0: number, x1: number, y1: number, leaves = 9, fruit = 3): string {
  let out = `<path d="M${n(x0)} ${n(y0)} Q${n((x0 + x1) / 2 + (y1 - y0) * 0.1)} ${n((y0 + y1) / 2 - (x1 - x0) * 0.1)} ${n(x1)} ${n(y1)}" stroke="#7a6248" stroke-width="1.6" fill="none"/>`;
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  for (let i = 0; i < leaves; i++) {
    const t = (i + 0.5) / leaves;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    const side = i % 2 ? 1 : -1;
    out += `<ellipse cx="${n(x)}" cy="${n(y + side * 4)}" rx="5.5" ry="1.8" fill="${i % 3 ? C.olive : C.sage}" transform="rotate(${n(ang + side * 35)} ${n(x)} ${n(y)})"/>`;
  }
  for (let i = 0; i < fruit; i++) {
    const t = (i + 1) / (fruit + 1);
    out += `<ellipse cx="${n(x0 + (x1 - x0) * t + 2)}" cy="${n(y0 + (y1 - y0) * t + 5)}" rx="2" ry="2.6" fill="#3d3550"/>`;
  }
  return `<g>${out}</g>`;
}

/** A cicada, the emblem of Provence. */
export function cicada(x: number, y: number, s: number, rot = 0): string {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot}) scale(${s})"><ellipse cx="0" cy="0" rx="4" ry="9" fill="#6f5a3a"/><circle cx="0" cy="-9" r="3.6" fill="#5a4a30"/><circle cx="-2.6" cy="-10" r="1.2" fill="${C.sunPale}"/><circle cx="2.6" cy="-10" r="1.2" fill="${C.sunPale}"/><path d="M-1 -5 C-12 -4 -14 8 -6 16 C-3 10 -2 2 -1 -5 Z M1 -5 C12 -4 14 8 6 16 C3 10 2 2 1 -5 Z" fill="#d9e3d6" opacity="0.8" stroke="#8a8a72" stroke-width="0.6"/></g>`;
}

/** Ground shadow under a figure or object. */
export function shadow(x: number, y: number, rx: number, ry = rx * 0.18): string {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${C.shadow}"/>`;
}

/** Rays fanning out behind an emblem or figure. */
export function rays(cx: number, cy: number, r: number, count: number, color: string, opacity = 0.35): string {
  let out = '';
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const a1 = a0 + (Math.PI / count) * 0.9;
    out += `<polygon points="${pts([
      [cx, cy],
      [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r],
      [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r],
    ])}"/>`;
  }
  return `<g fill="${color}" opacity="${opacity}">${out}</g>`;
}

/** A wreath of olive leaves around (cx, cy). */
export function wreath(cx: number, cy: number, r: number, color: string = C.olive, alt: string = C.sage): string {
  let out = '';
  const count = 26;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.05) continue;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const deg = (a * 180) / Math.PI;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.14)}" ry="${n(r * 0.05)}" fill="${i % 2 ? color : alt}" transform="rotate(${n(deg + 60)} ${n(x)} ${n(y)})"/>`;
  }
  return `<g><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="#7a6248" stroke-width="1.2"/>${out}</g>`;
}

/** A ribbon banner across (x0..x1) at y. */
export function ribbon(x0: number, x1: number, y: number, color: string = C.terracotta): string {
  const h = 12;
  return `<g><polygon points="${pts([
    [x0 - 12, y + 4],
    [x0, y],
    [x0, y + h],
    [x0 - 12, y + h + 4],
    [x0 - 7, y + h / 2 + 2],
  ])}" fill="${C.terracottaPale}"/><polygon points="${pts([
    [x1 + 12, y + 4],
    [x1, y],
    [x1, y + h],
    [x1 + 12, y + h + 4],
    [x1 + 7, y + h / 2 + 2],
  ])}" fill="${C.terracottaPale}"/><rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="${h}" fill="${color}"/><path d="M${n(x0 + 4)} ${n(y + h / 2)} H${n(x1 - 4)}" stroke="${C.sunPale}" stroke-width="0.8" stroke-dasharray="3 3"/></g>`;
}
