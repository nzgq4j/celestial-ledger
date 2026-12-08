// Drawing library for the Whimsical Cats deck: palette, the stitched
// storybook frame, soft scenery, the parameterised cat figure and the other
// storybook animals. Flat fills with rounded ink outlines throughout.
import { def, linear, n, poly, radial, rng, svgDoc } from '../deck-kit/core.ts';

export const C = {
  cream: '#fff9ef',
  paper: '#fbf1e4',
  ink: '#4a3428',
  inkSoft: '#7a5e4c',
  rose: '#c07a72',
  roseDeep: '#a25a55',
  blush: '#e8b4a6',
  butter: '#f2d48a',
  butterDeep: '#d9a94a',
  sage: '#a9b99a',
  sageDeep: '#7f9670',
  ginger: '#e0a46a',
  gingerDeep: '#b8743e',
  sky: '#bcd2e6',
  skyDeep: '#8fb0cf',
  lilac: '#c9b8dc',
  lilacDeep: '#9a86b8',
  mint: '#cfe3cf',
  peach: '#f6c9a8',
  stone: '#e6dccb',
  stoneDeep: '#c9b9a0',
  wood: '#b8875a',
  woodDeep: '#8a6040',
  night: '#4b4a7a',
  nightDeep: '#34335c',
  white: '#ffffff',
} as const;

export const INK_W = 1.4;
const STROKE = `stroke="${C.ink}" stroke-width="${INK_W}" stroke-linejoin="round" stroke-linecap="round"`;

/** A filled shape with the standard ink outline. */
export const inked = (d: string, fill: string, extra = ''): string => `<path d="${d}" fill="${fill}" ${STROKE}${extra}/>`;

/** A line drawn as an ink-outlined band of colour (arms, tails, stalks). */
export function band(d: string, color: string, w: number): string {
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${n(w + INK_W * 2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export const circle = (x: number, y: number, r: number, fill: string, extra = ''): string =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${STROKE}${extra}/>`;

export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0): string =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${STROKE}${rot ? ` transform="rotate(${n(rot)} ${n(x)} ${n(y)})"` : ''}/>`;

/** Rounded rectangle path. */
export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  return `M${n(x + r)} ${n(y)} H${n(x + w - r)} Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)} V${n(y + h - r)} Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)} H${n(x + r)} Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)} V${n(y + r)} Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Z`;
}

/** Points of a star with `count` points. */
export function starPoints(cx: number, cy: number, r: number, inner: number, count = 5, offset = -Math.PI / 2): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i < count * 2; i++) {
    const a = (i / (count * 2)) * Math.PI * 2 + offset;
    const rr = i % 2 === 0 ? r : inner;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return p;
}

export const star = (x: number, y: number, r: number, fill: string = C.butter, count = 5): string => inked(poly(starPoints(x, y, r, r * 0.45, count), true), fill);

/** A soft four-point sparkle without outline. */
export const sparkle = (x: number, y: number, r: number, fill: string = C.cream): string =>
  `<path d="M${n(x)} ${n(y - r)} Q${n(x + r * 0.18)} ${n(y - r * 0.18)} ${n(x + r)} ${n(y)} Q${n(x + r * 0.18)} ${n(y + r * 0.18)} ${n(x)} ${n(y + r)} Q${n(x - r * 0.18)} ${n(y + r * 0.18)} ${n(x - r)} ${n(y)} Q${n(x - r * 0.18)} ${n(y - r * 0.18)} ${n(x)} ${n(y - r)} Z" fill="${fill}"/>`;

/** A heart centred on (x, y). */
export const heart = (x: number, y: number, s: number, fill: string = C.rose): string =>
  inked(
    `M${n(x)} ${n(y + 6 * s)} C${n(x - 9 * s)} ${n(y)} ${n(x - 6 * s)} ${n(y - 7 * s)} ${n(x)} ${n(y - 3 * s)} C${n(x + 6 * s)} ${n(y - 7 * s)} ${n(x + 9 * s)} ${n(y)} ${n(x)} ${n(y + 6 * s)} Z`,
    fill,
  );

/** A paw print pointing up. */
export const paw = (x: number, y: number, s: number, fill: string): string =>
  `<g fill="${fill}"><ellipse cx="${n(x)}" cy="${n(y + 2 * s)}" rx="${n(3.6 * s)}" ry="${n(3 * s)}"/>${[
    [-3.6, -2.4],
    [-1.3, -4.4],
    [1.3, -4.4],
    [3.6, -2.4],
  ]
    .map(([dx, dy]) => `<circle cx="${n(x + dx * s)}" cy="${n(y + dy * s)}" r="${n(1.3 * s)}"/>`)
    .join('')}</g>`;

/* ---------- The card frame ---------- */

export interface CardSpec {
  /** Numeral shown in the top tag; empty for none. */
  label: string;
  body: string;
  /** Markup drawn above the frame, such as a court card's suit badge. */
  top?: string;
}

const SERIF = `font-family="Georgia,'Times New Roman',serif"`;

export function card(spec: CardSpec): string {
  def('pic', `<clipPath id="pic"><rect x="20" y="20" width="260" height="440" rx="10"/></clipPath>`);
  let scallops = '';
  for (let x = 22; x <= 278; x += 13) scallops += `<circle cx="${x}" cy="9" r="4"/><circle cx="${x}" cy="471" r="4"/>`;
  for (let y = 22; y <= 458; y += 13) scallops += `<circle cx="9" cy="${y}" r="4"/><circle cx="291" cy="${y}" r="4"/>`;
  const label = spec.label
    ? (() => {
        const w = Math.max(42, 22 + spec.label.length * 10);
        return `<g><path d="${rrect(150 - w / 2, 7, w, 25, 12.5)}" fill="${C.cream}" ${STROKE}/>${heart(150 - w / 2 - 2, 19.5, 0.55, C.rose)}${heart(150 + w / 2 + 2, 19.5, 0.55, C.rose)}
<text x="150" y="25" text-anchor="middle" ${SERIF} font-size="15" font-weight="700" letter-spacing="1" fill="${C.ink}">${spec.label}</text></g>`;
      })()
    : '';
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${C.rose}"/>
<g fill="${C.blush}">${scallops}</g>
<rect x="11" y="11" width="278" height="458" rx="10" fill="${C.paper}"/>
<rect x="15" y="15" width="270" height="450" rx="9" fill="none" stroke="${C.rose}" stroke-width="1.2" stroke-dasharray="4 3"/>
<g clip-path="url(#pic)"><rect x="20" y="20" width="260" height="440" fill="${C.cream}"/>${spec.body}</g>
<rect x="20" y="20" width="260" height="440" rx="10" fill="none" ${STROKE}/>
${paw(150, 470, 0.8, C.cream)}
${label}${spec.top ?? ''}`);
}

/* ---------- Sky and ground ---------- */

export type SkyKind = 'day' | 'warm' | 'dusk' | 'night' | 'dawn' | 'storm' | 'mint';

const SKIES: Record<SkyKind, [number, string][]> = {
  day: [
    [0, '#a9c8e4'],
    [1, '#e8f0f4'],
  ],
  warm: [
    [0, '#bcd6e8'],
    [1, '#fbe8c8'],
  ],
  dusk: [
    [0, '#b9a6d4'],
    [0.6, '#f0b9a8'],
    [1, '#fbdcb4'],
  ],
  night: [
    [0, C.nightDeep],
    [1, '#8a7fb0'],
  ],
  dawn: [
    [0, '#c7d6ea'],
    [0.6, '#f6d2c0'],
    [1, '#fde6c4'],
  ],
  storm: [
    [0, '#6e6a8c'],
    [1, '#b6aec8'],
  ],
  mint: [
    [0, '#cfe6e0'],
    [1, '#f6efe0'],
  ],
};

export function sky(kind: SkyKind, bottom = 460): string {
  return `<rect x="20" y="20" width="260" height="${n(bottom - 20)}" fill="${linear(`sky-${kind}`, SKIES[kind])}"/>`;
}

export function cloud(x: number, y: number, s: number, fill: string = C.cream): string {
  const d = `M${n(x - 24 * s)} ${n(y + 8 * s)} Q${n(x - 30 * s)} ${n(y - 4 * s)} ${n(x - 16 * s)} ${n(y - 4 * s)} Q${n(x - 14 * s)} ${n(y - 16 * s)} ${n(x - 2 * s)} ${n(y - 13 * s)} Q${n(x + 6 * s)} ${n(y - 22 * s)} ${n(x + 16 * s)} ${n(y - 10 * s)} Q${n(x + 30 * s)} ${n(y - 10 * s)} ${n(x + 26 * s)} ${n(y + 8 * s)} Z`;
  return inked(d, fill);
}

export function stars(seed: number, count: number, y0 = 30, y1 = 220, fill: string = C.butter): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 28 + r() * 244;
    const y = y0 + r() * (y1 - y0);
    out += r() < 0.35 ? sparkle(x, y, 3 + r() * 3, fill) : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.8 + r())}" fill="${fill}"/>`;
  }
  return out;
}

/** A sun with a sleepy cat-like smile. */
export function sun(cx: number, cy: number, r: number, face = true): string {
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r1 = r * (i % 2 ? 1.35 : 1.55);
    rays += `<path d="${poly([
      [cx + Math.cos(a - 0.1) * r * 1.05, cy + Math.sin(a - 0.1) * r * 1.05],
      [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
      [cx + Math.cos(a + 0.1) * r * 1.05, cy + Math.sin(a + 0.1) * r * 1.05],
    ], true)}" fill="${C.butter}" ${STROKE}/>`;
  }
  const f = face
    ? `<path d="M${n(cx - r * 0.45)} ${n(cy - r * 0.05)} q${n(r * 0.15)} ${n(r * 0.15)} ${n(r * 0.3)} 0 M${n(cx + r * 0.15)} ${n(cy - r * 0.05)} q${n(r * 0.15)} ${n(r * 0.15)} ${n(r * 0.3)} 0 M${n(cx - r * 0.15)} ${n(cy + r * 0.3)} q${n(r * 0.075)} ${n(r * 0.1)} ${n(r * 0.15)} 0 q${n(r * 0.075)} ${n(r * 0.1)} ${n(r * 0.15)} 0" fill="none" ${STROKE}/><circle cx="${n(cx - r * 0.5)}" cy="${n(cy + r * 0.25)}" r="${n(r * 0.13)}" fill="${C.blush}"/><circle cx="${n(cx + r * 0.5)}" cy="${n(cy + r * 0.25)}" r="${n(r * 0.13)}" fill="${C.blush}"/>`
    : '';
  return `<g>${rays}${circle(cx, cy, r, '#fbe3a0')}${f}</g>`;
}

/** A crescent moon open to the right, with a sleeping face. */
export function moon(cx: number, cy: number, r: number, fill: string = C.butter, face = true): string {
  const d = `M${n(cx)} ${n(cy - r)} A${n(r)} ${n(r)} 0 0 0 ${n(cx)} ${n(cy + r)} A${n(r * 0.5)} ${n(r)} 0 0 1 ${n(cx)} ${n(cy - r)} Z`;
  const f = face
    ? `<path d="M${n(cx - r * 0.8)} ${n(cy - r * 0.1)} q${n(r * 0.12)} ${n(r * 0.12)} ${n(r * 0.24)} 0" fill="none" ${STROKE}/><circle cx="${n(cx - r * 0.7)}" cy="${n(cy + r * 0.22)}" r="${n(r * 0.1)}" fill="${C.blush}"/>`
    : '';
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 1.7)}" fill="${radial('moonglow', [
    [0, C.cream, 0.55],
    [1, C.cream, 0],
  ])}"/>${inked(d, fill)}${f}`;
}

/** Rolling hills from `y` to the bottom. */
export function hills(y: number, fill: string, seed: number, amp = 14, bottom = 460): string {
  const r = rng(seed);
  let d = `M20 ${n(bottom)} L20 ${n(y)}`;
  let x = 20;
  while (x < 280) {
    const step = 50 + r() * 40;
    const nx = Math.min(280, x + step);
    d += ` Q${n((x + nx) / 2)} ${n(y - amp * (0.5 + r()))} ${n(nx)} ${n(y + (r() - 0.5) * amp * 0.6)}`;
    x = nx;
  }
  d += ` L280 ${n(bottom)} Z`;
  return inked(d, fill);
}

/** Soft rounded mountains. */
export function mountains(base: number, seed: number, fill: string = C.lilac, height = 80, snow = true): string {
  const r = rng(seed);
  let out = '';
  for (let x = 10; x < 300; x += 60 + r() * 30) {
    const h = height * (0.55 + r() * 0.45);
    const w = 50 + r() * 30;
    const d = `M${n(x - w)} ${n(base)} Q${n(x - w * 0.3)} ${n(base - h * 0.6)} ${n(x)} ${n(base - h)} Q${n(x + w * 0.3)} ${n(base - h * 0.6)} ${n(x + w)} ${n(base)} Z`;
    out += inked(d, fill);
    if (snow) out += inked(`M${n(x - w * 0.22)} ${n(base - h * 0.72)} Q${n(x)} ${n(base - h * 1.04)} ${n(x + w * 0.22)} ${n(base - h * 0.72)} Q${n(x + w * 0.1)} ${n(base - h * 0.64)} ${n(x)} ${n(base - h * 0.72)} Q${n(x - w * 0.1)} ${n(base - h * 0.64)} ${n(x - w * 0.22)} ${n(base - h * 0.72)} Z`, C.cream);
  }
  return out;
}

export function ground(y: number, fill: string, bottom = 460): string {
  return `<rect x="20" y="${n(y)}" width="260" height="${n(bottom - y)}" fill="${fill}"/><path d="M20 ${n(y)} H280" ${STROKE}/>`;
}

/** Wavy water lines on a pond or sea fill. */
export function water(y: number, fill: string = C.sky, bottom = 460, x0 = 20, x1 = 280): string {
  let d = '';
  for (let k = 0; k < 5; k++) {
    const yy = y + 10 + k * ((bottom - y) / 5);
    for (let x = x0 + 14 + (k % 2) * 20; x < x1 - 20; x += 46) d += `M${n(x)} ${n(yy)} q5 -4 10 0 t10 0`;
  }
  return `<rect x="${n(x0)}" y="${n(y)}" width="${n(x1 - x0)}" height="${n(bottom - y)}" fill="${fill}"/><path d="M${n(x0)} ${n(y)} H${n(x1)}" ${STROKE}/><path d="${d}" stroke="${C.cream}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
}

/** Little flowers scattered in a band. */
export function flowers(seed: number, count: number, y0: number, y1: number, colors: readonly string[] = [C.rose, C.butter, C.cream, C.lilac]): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 26 + r() * 248;
    const y = y0 + r() * (y1 - y0);
    const s = 2.4 + ((y - y0) / Math.max(1, y1 - y0)) * 2.4;
    const c = colors[Math.floor(r() * colors.length)];
    out += `<path d="M${n(x)} ${n(y)} v${n(s * 2.4)}" stroke="${C.sageDeep}" stroke-width="1"/>`;
    out += `<g fill="${c}" stroke="${C.ink}" stroke-width="0.6">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${n(x + Math.cos((a * Math.PI) / 180) * s * 0.7)}" cy="${n(y + Math.sin((a * Math.PI) / 180) * s * 0.7)}" r="${n(s * 0.55)}"/>`).join('')}</g><circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 0.35)}" fill="${C.butterDeep}"/>`;
  }
  return out;
}

/** Tufts of grass. */
export function tufts(seed: number, count: number, y0: number, y1: number, color: string = C.sageDeep): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = 26 + r() * 248;
    const y = y0 + r() * (y1 - y0);
    d += `M${n(x - 3)} ${n(y)} q1 -5 0 -7 M${n(x)} ${n(y)} q0 -6 1 -9 M${n(x + 3)} ${n(y)} q-1 -5 1 -7`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
}

/** A round storybook tree. */
export function tree(x: number, base: number, s: number, leaf: string = C.sage, fruit = ''): string {
  const trunk = inked(`M${n(x - 5 * s)} ${n(base)} L${n(x - 3 * s)} ${n(base - 40 * s)} H${n(x + 3 * s)} L${n(x + 5 * s)} ${n(base)} Z`, C.wood);
  const crown = inked(
    `M${n(x - 26 * s)} ${n(base - 44 * s)} Q${n(x - 34 * s)} ${n(base - 70 * s)} ${n(x - 14 * s)} ${n(base - 78 * s)} Q${n(x - 4 * s)} ${n(base - 98 * s)} ${n(x + 14 * s)} ${n(base - 84 * s)} Q${n(x + 34 * s)} ${n(base - 80 * s)} ${n(x + 28 * s)} ${n(base - 56 * s)} Q${n(x + 30 * s)} ${n(base - 36 * s)} ${n(x + 8 * s)} ${n(base - 38 * s)} Q${n(x - 18 * s)} ${n(base - 30 * s)} ${n(x - 26 * s)} ${n(base - 44 * s)} Z`,
    leaf,
  );
  const dots = fruit
    ? [
        [-12, -60],
        [8, -70],
        [16, -52],
        [-4, -48],
      ]
        .map(([dx, dy]) => `<circle cx="${n(x + dx * s)}" cy="${n(y(base, dy, s))}" r="${n(3 * s)}" fill="${fruit}" stroke="${C.ink}" stroke-width="0.8"/>`)
        .join('')
    : '';
  return trunk + crown + dots;
}
const y = (base: number, dy: number, s: number): number => base + dy * s;

/** A small cottage. */
export function cottage(x: number, base: number, s: number, wall: string = C.cream, roof: string = C.rose): string {
  return `<g>${inked(`M${n(x - 22 * s)} ${n(base)} V${n(base - 26 * s)} H${n(x + 22 * s)} V${n(base)} Z`, wall)}${inked(`M${n(x - 28 * s)} ${n(base - 24 * s)} L${n(x)} ${n(base - 46 * s)} L${n(x + 28 * s)} ${n(base - 24 * s)} Z`, roof)}${inked(rrect(x - 5 * s, base - 16 * s, 10 * s, 16 * s, 3 * s), C.wood)}${inked(rrect(x + 9 * s, base - 20 * s, 8 * s, 8 * s, 1.5 * s), C.sky)}${inked(`M${n(x + 12 * s)} ${n(base - 38 * s)} V${n(base - 48 * s)} H${n(x + 18 * s)} V${n(base - 33 * s)}`, C.stoneDeep)}</g>`;
}

/** A stone tower with a window, for the Moon and Death. */
export function tower(x: number, base: number, w: number, h: number, wall: string = C.stone, roof: string = C.rose): string {
  return `${inked(`M${n(x - w / 2)} ${n(base)} V${n(base - h)} H${n(x + w / 2)} V${n(base)} Z`, wall)}${inked(`M${n(x - w / 2 - 4)} ${n(base - h)} L${n(x)} ${n(base - h - w * 0.8)} L${n(x + w / 2 + 4)} ${n(base - h)} Z`, roof)}${inked(rrect(x - 4, base - h + 16, 8, 12, 4), C.butter)}`;
}

/* ---------- The cat figure ---------- */

export interface Coat {
  fill: string;
  /** Darker marking colour for stripes. */
  stripe?: string;
  /** Second patch colour (calico) */
  patch?: string;
  /** Third patch colour (calico) */
  patch2?: string;
  /** White muzzle and chest (tuxedo). */
  bib?: boolean;
  /** Features drawn in a light colour on a dark coat. */
  dark?: boolean;
}

export const COATS = {
  ginger: { fill: C.ginger, stripe: C.gingerDeep },
  grey: { fill: '#b4b2bc', stripe: '#8c8996' },
  black: { fill: '#3d3438', dark: true },
  calico: { fill: C.cream, patch: C.ginger, patch2: '#5a4a44' },
  cream: { fill: '#f3e3c8', stripe: '#e0c9a2' },
  tabby: { fill: '#c9a27a', stripe: '#8d6a48' },
  tuxedo: { fill: '#3d3438', bib: true, dark: true },
  white: { fill: C.white },
  blue: { fill: '#9aa8bc', stripe: '#7d8aa0' },
} as const satisfies Record<string, Coat>;

export type Hat =
  | 'none'
  | 'crown'
  | 'stars'
  | 'triple'
  | 'hood'
  | 'veil'
  | 'flowers'
  | 'horns'
  | 'halo'
  | 'helmet'
  | 'beret'
  | 'wizard'
  | 'laurel';

export interface Cat {
  x: number;
  /** Ground line the cat stands or sits on. */
  y: number;
  /** Standing height in px. */
  h: number;
  coat: Coat;
  pose?: 'stand' | 'sit' | 'kneel';
  /** Robe colour; undefined draws a short tunic over legs. */
  robe?: string;
  trim?: string;
  cloak?: string;
  hat?: Hat;
  hatColor?: string;
  left?: [number, number];
  right?: [number, number];
  eyes?: 'open' | 'closed';
  wings?: string;
  /** Tail side: 1 right, -1 left. */
  tail?: 1 | -1;
  /** Legs apart for walking. */
  stride?: number;
}

/** A storybook cat standing upright, seated or kneeling, in a robe or tunic. */
export function cat(f: Cat): string {
  const pose = f.pose ?? 'stand';
  const k = pose === 'sit' ? 0.8 : pose === 'kneel' ? 0.76 : 1;
  const h = f.h;
  const x = f.x;
  const g = f.y;
  const r = h * 0.17;
  const top = g - h * k;
  const hy = top + r * 1.45;
  const ys = hy + r * 0.85;
  const sw = r * 0.78;
  const coat = f.coat;
  const trim = f.trim ?? C.butter;
  const out: string[] = [];

  if (f.wings) {
    const wing = (dir: number) =>
      inked(
        `M${n(x + dir * sw * 0.5)} ${n(ys + r * 0.3)} C${n(x + dir * r * 2.6)} ${n(ys - r * 1.8)} ${n(x + dir * r * 3.4)} ${n(ys - r * 0.2)} ${n(x + dir * r * 2.7)} ${n(ys + r * 0.9)} C${n(x + dir * r * 2.3)} ${n(ys + r * 0.5)} ${n(x + dir * r * 2.1)} ${n(ys + r * 1.4)} ${n(x + dir * r * 1.6)} ${n(ys + r * 1.2)} C${n(x + dir * r * 1.3)} ${n(ys + r * 1.6)} ${n(x + dir * r * 1)} ${n(ys + r * 1.6)} ${n(x + dir * sw * 0.5)} ${n(ys + r * 1.4)} Z`,
        f.wings,
      );
    out.push(wing(-1) + wing(1));
  }

  // Tail behind the body.
  const ts = f.tail ?? 1;
  const tailBase: [number, number] = [x + ts * sw * 0.8, g - h * k * 0.18];
  out.push(band(`M${n(tailBase[0])} ${n(tailBase[1])} q${n(ts * r * 1.3)} ${n(-r * 0.1)} ${n(ts * r * 1.1)} ${n(-r * 1.3)} q${n(-ts * r * 0.1)} ${n(-r * 0.5)} ${n(ts * r * 0.35)} ${n(-r * 0.7)}`, coat.fill, r * 0.3));

  if (f.cloak) {
    out.push(inked(`M${n(x - sw * 1.05)} ${n(ys)} Q${n(x - r * 1.7)} ${n(g - h * k * 0.3)} ${n(x - r * 1.65)} ${n(g - 1)} H${n(x + r * 1.65)} Q${n(x + r * 1.7)} ${n(g - h * k * 0.3)} ${n(x + sw * 1.05)} ${n(ys)} Z`, f.cloak));
  }

  // Body: a robe to the ground, or a tunic over two legs.
  const hem = pose === 'sit' ? r * 1.45 : pose === 'kneel' ? r * 1.35 : r * 1.2;
  if (f.robe || pose !== 'stand') {
    const fill = f.robe ?? C.sage;
    out.push(inked(`M${n(x - sw)} ${n(ys)} H${n(x + sw)} Q${n(x + hem * 0.9)} ${n(g - h * k * 0.35)} ${n(x + hem)} ${n(g - r * 0.18)} Q${n(x)} ${n(g + r * 0.05)} ${n(x - hem)} ${n(g - r * 0.18)} Q${n(x - hem * 0.9)} ${n(g - h * k * 0.35)} ${n(x - sw)} ${n(ys)} Z`, fill));
    out.push(`<path d="M${n(x - hem * 0.96)} ${n(g - r * 0.5)} Q${n(x)} ${n(g - r * 0.25)} ${n(x + hem * 0.96)} ${n(g - r * 0.5)}" stroke="${trim}" stroke-width="${n(r * 0.16)}" fill="none"/>`);
    if (pose === 'stand') {
      out.push(ellipse(x - r * 0.45, g - r * 0.08, r * 0.32, r * 0.18, coat.fill), ellipse(x + r * 0.45, g - r * 0.08, r * 0.32, r * 0.18, coat.fill));
    } else {
      out.push(ellipse(x - r * 0.55, g - r * 0.1, r * 0.34, r * 0.2, coat.fill), ellipse(x + r * 0.55, g - r * 0.1, r * 0.34, r * 0.2, coat.fill));
    }
  } else {
    const st = f.stride ?? 0;
    const hipY = g - h * 0.3;
    out.push(band(`M${n(x - r * 0.4)} ${n(hipY)} L${n(x - r * 0.4 - st)} ${n(g - r * 0.2)}`, coat.fill, r * 0.42));
    out.push(band(`M${n(x + r * 0.4)} ${n(hipY)} L${n(x + r * 0.4 + st)} ${n(g - r * 0.2)}`, coat.fill, r * 0.42));
    out.push(ellipse(x - r * 0.4 - st - r * 0.05, g - r * 0.1, r * 0.3, r * 0.17, coat.fill), ellipse(x + r * 0.4 + st + r * 0.05, g - r * 0.1, r * 0.3, r * 0.17, coat.fill));
    out.push(inked(`M${n(x - sw)} ${n(ys)} H${n(x + sw)} Q${n(x + r * 1.05)} ${n(hipY - r * 0.4)} ${n(x + r * 1.02)} ${n(hipY + r * 0.25)} Q${n(x)} ${n(hipY + r * 0.5)} ${n(x - r * 1.02)} ${n(hipY + r * 0.25)} Q${n(x - r * 1.05)} ${n(hipY - r * 0.4)} ${n(x - sw)} ${n(ys)} Z`, trim === C.butter ? C.sage : trim));
    out.push(`<path d="M${n(x - r * 0.95)} ${n(hipY)} Q${n(x)} ${n(hipY + r * 0.3)} ${n(x + r * 0.95)} ${n(hipY)}" stroke="${C.butter}" stroke-width="${n(r * 0.14)}" fill="none"/>`);
  }
  // Collar.
  out.push(inked(`M${n(x - sw * 0.85)} ${n(ys + r * 0.05)} Q${n(x)} ${n(ys + r * 0.55)} ${n(x + sw * 0.85)} ${n(ys + r * 0.05)} Q${n(x)} ${n(ys + r * 0.25)} ${n(x - sw * 0.85)} ${n(ys + r * 0.05)} Z`, trim));
  if (coat.bib) out.push(inked(`M${n(x - r * 0.3)} ${n(ys + r * 0.2)} Q${n(x)} ${n(ys + r * 0.85)} ${n(x + r * 0.3)} ${n(ys + r * 0.2)} Z`, C.white));

  // Arms ending in paws.
  const sleeve = f.robe ?? (trim === C.butter ? C.sage : trim);
  const arm = (sx: number, hand: [number, number]) => {
    const sy = ys + r * 0.3;
    const mx = (sx + hand[0]) / 2 + (hand[0] > sx ? r * 0.25 : -r * 0.25);
    const my = Math.max(sy, hand[1]) + r * 0.15;
    return band(`M${n(sx)} ${n(sy)} Q${n(mx)} ${n(my)} ${n(hand[0])} ${n(hand[1])}`, sleeve, r * 0.36) + circle(hand[0], hand[1], r * 0.22, coat.fill);
  };
  out.push(arm(x - sw * 0.85, f.left ?? [x - r * 1.1, ys + r * 1.6]));
  out.push(arm(x + sw * 0.85, f.right ?? [x + r * 1.1, ys + r * 1.6]));

  // Head.
  out.push(head(x, hy, r, coat, f.eyes ?? 'open', f.hat ?? 'none', f.hatColor));
  return `<g>${out.join('')}</g>`;
}

let headSeq = 0;

/** A cat head with ears, face and headwear, centred on (x, y) with radius r. */
export function head(x: number, y: number, r: number, coat: Coat, eyes: 'open' | 'closed' = 'open', hat: Hat = 'none', hatColor?: string): string {
  const out: string[] = [];
  const featureColor = coat.dark ? C.cream : C.ink;
  const ear = (dir: number) => {
    const bx = x + dir * r * 0.62;
    const by = y - r * 0.62;
    const tip: [number, number] = [x + dir * r * 0.92, y - r * 1.38];
    const outer = poly([
      [bx - dir * r * 0.42, by - r * 0.1],
      tip,
      [bx + dir * r * 0.36, by + r * 0.32],
    ], true);
    const inner = poly([
      [bx - dir * r * 0.22, by - r * 0.08],
      [tip[0] - dir * r * 0.06, tip[1] + r * 0.3],
      [bx + dir * r * 0.2, by + r * 0.16],
    ], true);
    return inked(outer, coat.fill) + `<path d="${inner}" fill="${C.blush}"/>`;
  };
  if (hat !== 'hood') out.push(ear(-1), ear(1));
  const id = `head${headSeq++}`;
  def(id, `<clipPath id="${id}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.08)}" ry="${n(r * 0.94)}"/></clipPath>`);
  out.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.08)}" ry="${n(r * 0.94)}" fill="${coat.fill}"/>`);
  let marks = '';
  if (coat.patch) marks += `<ellipse cx="${n(x - r * 0.7)}" cy="${n(y - r * 0.55)}" rx="${n(r * 0.7)}" ry="${n(r * 0.55)}" fill="${coat.patch}"/>`;
  if (coat.patch2) marks += `<ellipse cx="${n(x + r * 0.8)}" cy="${n(y - r * 0.4)}" rx="${n(r * 0.5)}" ry="${n(r * 0.45)}" fill="${coat.patch2}"/>`;
  if (coat.stripe) marks += `<path d="M${n(x)} ${n(y - r * 0.95)} V${n(y - r * 0.6)} M${n(x - r * 0.3)} ${n(y - r * 0.9)} L${n(x - r * 0.22)} ${n(y - r * 0.6)} M${n(x + r * 0.3)} ${n(y - r * 0.9)} L${n(x + r * 0.22)} ${n(y - r * 0.6)} M${n(x - r * 1.1)} ${n(y)} H${n(x - r * 0.8)} M${n(x + r * 1.1)} ${n(y)} H${n(x + r * 0.8)}" stroke="${coat.stripe}" stroke-width="${n(r * 0.12)}" stroke-linecap="round"/>`;
  if (coat.bib) marks += `<ellipse cx="${n(x)}" cy="${n(y + r * 0.55)}" rx="${n(r * 0.62)}" ry="${n(r * 0.5)}" fill="${C.white}"/>`;
  if (marks) out.push(`<g clip-path="url(#${id})">${marks}</g>`);
  out.push(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.08)}" ry="${n(r * 0.94)}" fill="none" ${STROKE}/>`);

  // Face.
  const ey = y + r * 0.02;
  const ex = r * 0.4;
  const fw = Math.max(1, r * 0.08);
  if (eyes === 'open') {
    out.push(`<g fill="${featureColor}"><ellipse cx="${n(x - ex)}" cy="${n(ey)}" rx="${n(r * 0.1)}" ry="${n(r * 0.13)}"/><ellipse cx="${n(x + ex)}" cy="${n(ey)}" rx="${n(r * 0.1)}" ry="${n(r * 0.13)}"/></g><g fill="${C.white}"><circle cx="${n(x - ex + r * 0.03)}" cy="${n(ey - r * 0.05)}" r="${n(r * 0.035)}"/><circle cx="${n(x + ex + r * 0.03)}" cy="${n(ey - r * 0.05)}" r="${n(r * 0.035)}"/></g>`);
  } else {
    out.push(`<path d="M${n(x - ex - r * 0.14)} ${n(ey)} q${n(r * 0.14)} ${n(r * 0.14)} ${n(r * 0.28)} 0 M${n(x + ex - r * 0.14)} ${n(ey)} q${n(r * 0.14)} ${n(r * 0.14)} ${n(r * 0.28)} 0" fill="none" stroke="${featureColor}" stroke-width="${n(fw)}" stroke-linecap="round"/>`);
  }
  const ny = y + r * 0.3;
  out.push(`<path d="M${n(x - r * 0.09)} ${n(ny)} h${n(r * 0.18)} l${n(-r * 0.09)} ${n(r * 0.1)} Z" fill="${C.rose}"/>`);
  out.push(`<path d="M${n(x)} ${n(ny + r * 0.1)} q${n(-r * 0.04)} ${n(r * 0.14)} ${n(-r * 0.16)} ${n(r * 0.08)} M${n(x)} ${n(ny + r * 0.1)} q${n(r * 0.04)} ${n(r * 0.14)} ${n(r * 0.16)} ${n(r * 0.08)}" fill="none" stroke="${featureColor}" stroke-width="${n(fw * 0.8)}" stroke-linecap="round"/>`);
  out.push(`<g fill="${C.blush}" opacity="0.75"><circle cx="${n(x - r * 0.62)}" cy="${n(y + r * 0.32)}" r="${n(r * 0.14)}"/><circle cx="${n(x + r * 0.62)}" cy="${n(y + r * 0.32)}" r="${n(r * 0.14)}"/></g>`);
  out.push(`<path d="M${n(x - r * 0.5)} ${n(ny + r * 0.02)} L${n(x - r * 1.25)} ${n(ny - r * 0.1)} M${n(x - r * 0.5)} ${n(ny + r * 0.1)} L${n(x - r * 1.25)} ${n(ny + r * 0.16)} M${n(x + r * 0.5)} ${n(ny + r * 0.02)} L${n(x + r * 1.25)} ${n(ny - r * 0.1)} M${n(x + r * 0.5)} ${n(ny + r * 0.1)} L${n(x + r * 1.25)} ${n(ny + r * 0.16)}" stroke="${featureColor}" stroke-width="${n(Math.max(0.6, r * 0.04))}" stroke-linecap="round" opacity="0.7"/>`);
  out.push(headwear(hat, x, y, r, hatColor));
  return out.join('');
}

function headwear(hat: Hat, x: number, y: number, r: number, color?: string): string {
  const t = y - r * 0.94;
  switch (hat) {
    case 'crown':
      return inked(poly([
        [x - r * 0.62, t + r * 0.12],
        [x - r * 0.7, t - r * 0.55],
        [x - r * 0.34, t - r * 0.2],
        [x, t - r * 0.7],
        [x + r * 0.34, t - r * 0.2],
        [x + r * 0.7, t - r * 0.55],
        [x + r * 0.62, t + r * 0.12],
      ], true), color ?? C.butter) + `<circle cx="${n(x)}" cy="${n(t - r * 0.05)}" r="${n(r * 0.09)}" fill="${C.rose}"/>`;
    case 'stars': {
      let s = '';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        s += star(x + Math.cos(a) * r * 1.45, y - r * 0.15 + Math.sin(a) * r * 1.35, r * 0.15, C.butter);
      }
      return s;
    }
    case 'triple': {
      const c = color ?? C.butter;
      return inked(`M${n(x - r * 0.55)} ${n(t + r * 0.15)} Q${n(x - r * 0.6)} ${n(t - r * 1.2)} ${n(x)} ${n(t - r * 1.35)} Q${n(x + r * 0.6)} ${n(t - r * 1.2)} ${n(x + r * 0.55)} ${n(t + r * 0.15)} Z`, c) +
        `<path d="M${n(x - r * 0.56)} ${n(t - r * 0.15)} H${n(x + r * 0.56)} M${n(x - r * 0.5)} ${n(t - r * 0.55)} H${n(x + r * 0.5)} M${n(x - r * 0.38)} ${n(t - r * 0.92)} H${n(x + r * 0.38)}" stroke="${C.rose}" stroke-width="${n(r * 0.1)}"/>` +
        circle(x, t - r * 1.42, r * 0.1, C.rose);
    }
    case 'hood': {
      const c = color ?? C.inkSoft;
      return inked(`M${n(x - r * 1.25)} ${n(y + r * 0.95)} Q${n(x - r * 1.45)} ${n(y - r * 1.5)} ${n(x)} ${n(y - r * 1.6)} Q${n(x + r * 1.45)} ${n(y - r * 1.5)} ${n(x + r * 1.25)} ${n(y + r * 0.95)} Q${n(x + r * 1.15)} ${n(y - r * 0.9)} ${n(x)} ${n(y - r * 1.05)} Q${n(x - r * 1.15)} ${n(y - r * 0.9)} ${n(x - r * 1.25)} ${n(y + r * 0.95)} Z`, c);
    }
    case 'veil': {
      const c = color ?? C.sky;
      return inked(`M${n(x - r * 1.2)} ${n(y + r * 1.4)} Q${n(x - r * 1.35)} ${n(t - r * 0.15)} ${n(x)} ${n(t - r * 0.1)} Q${n(x + r * 1.35)} ${n(t - r * 0.15)} ${n(x + r * 1.2)} ${n(y + r * 1.4)} L${n(x + r * 1.02)} ${n(y + r * 0.2)} Q${n(x)} ${n(t + r * 0.05)} ${n(x - r * 1.02)} ${n(y + r * 0.2)} Z`, c) + moon(x + r * 0.06, t - r * 0.25, r * 0.3, C.butter, false);
    }
    case 'flowers': {
      let s = '';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 1.08 + (i / 6) * Math.PI * 0.84;
        const fx = x + Math.cos(a) * r * 1.0;
        const fy = y + Math.sin(a) * r * 0.92;
        s += circle(fx, fy, r * 0.16, i % 2 ? C.rose : C.butter) + `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(r * 0.06)}" fill="${C.cream}"/>`;
      }
      return s;
    }
    case 'horns':
      return inked(`M${n(x - r * 0.4)} ${n(t + r * 0.1)} Q${n(x - r * 0.9)} ${n(t - r * 0.4)} ${n(x - r * 0.5)} ${n(t - r * 0.75)} Q${n(x - r * 0.55)} ${n(t - r * 0.3)} ${n(x - r * 0.15)} ${n(t + r * 0.05)} Z M${n(x + r * 0.4)} ${n(t + r * 0.1)} Q${n(x + r * 0.9)} ${n(t - r * 0.4)} ${n(x + r * 0.5)} ${n(t - r * 0.75)} Q${n(x + r * 0.55)} ${n(t - r * 0.3)} ${n(x + r * 0.15)} ${n(t + r * 0.05)} Z`, color ?? C.roseDeep);
    case 'halo':
      return `<ellipse cx="${n(x)}" cy="${n(t - r * 0.55)}" rx="${n(r * 0.75)}" ry="${n(r * 0.2)}" fill="none" stroke="${C.ink}" stroke-width="${n(r * 0.16 + INK_W * 2)}"/><ellipse cx="${n(x)}" cy="${n(t - r * 0.55)}" rx="${n(r * 0.75)}" ry="${n(r * 0.2)}" fill="none" stroke="${color ?? C.butter}" stroke-width="${n(r * 0.16)}"/>`;
    case 'helmet':
      return inked(`M${n(x - r * 1.0)} ${n(y - r * 0.15)} Q${n(x - r * 1.05)} ${n(t - r * 0.35)} ${n(x)} ${n(t - r * 0.4)} Q${n(x + r * 1.05)} ${n(t - r * 0.35)} ${n(x + r * 1.0)} ${n(y - r * 0.15)} Q${n(x)} ${n(y - r * 0.4)} ${n(x - r * 1.0)} ${n(y - r * 0.15)} Z`, color ?? '#cfd6de') +
        inked(`M${n(x)} ${n(t - r * 0.4)} Q${n(x + r * 0.3)} ${n(t - r * 1.2)} ${n(x + r * 0.9)} ${n(t - r * 1.1)} Q${n(x + r * 0.4)} ${n(t - r * 0.8)} ${n(x + r * 0.2)} ${n(t - r * 0.35)} Z`, C.rose);
    case 'beret':
      return inked(`M${n(x - r * 0.95)} ${n(t + r * 0.25)} Q${n(x - r * 1.0)} ${n(t - r * 0.6)} ${n(x + r * 0.2)} ${n(t - r * 0.55)} Q${n(x + r * 1.15)} ${n(t - r * 0.4)} ${n(x + r * 0.85)} ${n(t + r * 0.2)} Q${n(x)} ${n(t - r * 0.05)} ${n(x - r * 0.95)} ${n(t + r * 0.25)} Z`, color ?? C.rose) + `<path d="M${n(x + r * 0.1)} ${n(t - r * 0.55)} v${n(-r * 0.2)}" ${STROKE}/>` + `<path d="M${n(x + r * 0.55)} ${n(t - r * 0.25)} q${n(r * 0.3)} ${n(-r * 0.2)} ${n(r * 0.6)} ${n(-r * 0.6)}" stroke="${C.ink}" stroke-width="1" fill="none"/>` + ellipse(x + r * 1.15, t - r * 0.85, r * 0.12, r * 0.26, C.cream, 30);
    case 'wizard':
      return inked(`M${n(x - r * 1.1)} ${n(t + r * 0.25)} Q${n(x)} ${n(t - r * 0.05)} ${n(x + r * 1.1)} ${n(t + r * 0.25)} L${n(x + r * 0.5)} ${n(t)} L${n(x + r * 0.25)} ${n(t - r * 1.6)} L${n(x - r * 0.5)} ${n(t)} Z`, color ?? C.lilacDeep) + star(x, t - r * 0.5, r * 0.18, C.butter);
    case 'laurel': {
      let s = '';
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * 1.1 + (i / 5) * Math.PI * 0.8;
        const lx = x + Math.cos(a) * r * 0.98;
        const ly = y + Math.sin(a) * r * 0.88;
        s += ellipse(lx, ly, r * 0.2, r * 0.09, C.sage, (a * 180) / Math.PI + 90);
      }
      return s;
    }
    default:
      return '';
  }
}

/** A cat sitting on its haunches, seen from the front (Chariot, Wheel, decoration). */
export function sittingCat(x: number, ground: number, s: number, coat: Coat, eyes: 'open' | 'closed' = 'open', hat: Hat = 'none'): string {
  const r = 14 * s;
  const body = inked(`M${n(x - r * 0.7)} ${n(ground - r * 2.6)} Q${n(x - r * 1.6)} ${n(ground - r * 0.6)} ${n(x - r * 1.2)} ${n(ground)} H${n(x + r * 1.2)} Q${n(x + r * 1.6)} ${n(ground - r * 0.6)} ${n(x + r * 0.7)} ${n(ground - r * 2.6)} Z`, coat.fill);
  const tail = band(`M${n(x + r * 1.1)} ${n(ground - r * 0.25)} q${n(r * 1.1)} 0 ${n(r * 1.0)} ${n(-r * 1.1)}`, coat.fill, r * 0.3);
  const bib = coat.bib ? inked(`M${n(x - r * 0.45)} ${n(ground - r * 2.3)} Q${n(x)} ${n(ground - r * 0.8)} ${n(x + r * 0.45)} ${n(ground - r * 2.3)} Z`, C.white) : '';
  const paws = ellipse(x - r * 0.4, ground - r * 0.15, r * 0.32, r * 0.2, coat.fill) + ellipse(x + r * 0.4, ground - r * 0.15, r * 0.32, r * 0.2, coat.fill);
  return tail + body + bib + paws + head(x, ground - r * 3.1, r, coat, eyes, hat);
}

/** A cat curled asleep in a ring. */
export function curledCat(x: number, y: number, s: number, coat: Coat): string {
  const r = 14 * s;
  return ellipse(x, y, r * 1.7, r * 1.0, coat.fill) + band(`M${n(x + r * 1.5)} ${n(y + r * 0.3)} q${n(r * 0.2)} ${n(r * 0.8)} ${n(-r * 1.1)} ${n(r * 0.75)}`, coat.fill, r * 0.32) + head(x - r * 0.9, y - r * 0.15, r * 0.75, coat, 'closed');
}

/* ---------- Other storybook animals ---------- */

export type Beast = 'dog' | 'wolf' | 'horse' | 'lion' | 'mouse';

/** A side-view animal standing on `ground`, facing right (1) or left (-1). */
export function beast(kind: Beast, x: number, groundY: number, s: number, fill: string, facing: 1 | -1 = 1, howl = false): string {
  const ns = 'vector-effect="non-scaling-stroke"';
  const sk = `stroke="${C.ink}" stroke-width="${INK_W}" stroke-linejoin="round" stroke-linecap="round" ${ns}`;
  const e = (cx: number, cy: number, rx: number, ry: number, f: string, rot = 0) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${sk}${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
  const p = (d: string, f: string) => `<path d="${d}" fill="${f}" ${sk}/>`;
  const leg = (lx: number, top: number, len: number, w: number, f: string) => p(rrect(lx - w / 2, top, w, len, w / 2), f);
  let inner = '';
  if (kind === 'dog' || kind === 'wolf') {
    const dark = kind === 'wolf' ? '#7c7a86' : C.gingerDeep;
    const tail = kind === 'wolf' ? p('M-20 -26 Q-38 -30 -36 -14 Q-30 -22 -20 -20 Z', fill) : p('M-20 -26 Q-30 -40 -24 -46 Q-22 -36 -16 -28 Z', fill);
    const headG = `<g${howl ? ' transform="rotate(-35 16 -32)"' : ''}>${e(20, -36, 11, 10, fill)}${e(30, -33, 8, 5.5, fill)}<circle cx="37" cy="-34" r="2" fill="${C.ink}"/><circle cx="21" cy="-39" r="1.6" fill="${C.ink}"/>${
      kind === 'wolf' ? p('M13 -42 L14 -56 L22 -45 Z', fill) : e(13, -38, 4, 9, dark, 15)
    }${howl ? `<path d="M34 -29 q3 3 6 0" fill="none" ${sk}/>` : ''}</g>`;
    inner = tail + leg(-14, -22, 22, 6, fill) + leg(-6, -22, 22, 6, fill) + leg(8, -22, 22, 6, fill) + leg(15, -22, 22, 6, fill) + e(0, -24, 22, 11, fill) + headG;
  } else if (kind === 'horse') {
    inner =
      p('M-30 -50 Q-44 -44 -42 -20 Q-36 -32 -30 -40 Z', '#c9b9a0') +
      leg(-22, -44, 44, 8, fill) +
      leg(-12, -44, 44, 8, fill) +
      leg(14, -44, 44, 8, fill) +
      leg(24, -44, 44, 8, fill) +
      e(0, -50, 32, 15, fill) +
      p('M18 -58 Q22 -82 34 -90 L44 -78 Q34 -70 30 -50 Z', fill) +
      e(42, -84, 14, 8, fill, 30) +
      p('M30 -92 L31 -102 L37 -94 Z', fill) +
      `<circle cx="42" cy="-88" r="1.8" fill="${C.ink}"/><circle cx="52" cy="-79" r="1.2" fill="${C.ink}"/>` +
      `<path d="M30 -90 Q22 -80 20 -62 M27 -86 Q20 -78 18 -66" fill="none" stroke="#c9b9a0" stroke-width="4" stroke-linecap="round" ${ns}/>`;
  } else if (kind === 'lion') {
    let mane = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      mane += e(Math.round((26 + Math.cos(a) * 13) * 10) / 10, Math.round((-40 + Math.sin(a) * 13) * 10) / 10, 7, 7, C.gingerDeep);
    }
    inner =
      `<path d="M-26 -30 Q-46 -30 -44 -12" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" ${ns}/><path d="M-26 -30 Q-46 -30 -44 -12" fill="none" stroke="${fill}" stroke-width="2.6" stroke-linecap="round" ${ns}/>` +
      e(-44, -10, 4, 5, C.gingerDeep) +
      leg(-18, -24, 24, 8, fill) +
      leg(-8, -24, 24, 8, fill) +
      leg(10, -24, 24, 8, fill) +
      leg(20, -24, 24, 8, fill) +
      e(0, -28, 28, 13, fill) +
      mane +
      e(26, -40, 12, 11, fill) +
      e(32, -36, 6, 4.5, C.cream) +
      `<circle cx="22" cy="-43" r="1.8" fill="${C.ink}"/><circle cx="31" cy="-43" r="1.8" fill="${C.ink}"/><path d="M30.5 -38 h3 l-1.5 2 Z" fill="${C.rose}"/><path d="M28 -34 q2 2 4 0 q2 2 4 0" fill="none" ${sk}/>`;
  } else {
    inner =
      `<path d="M-7 -4 Q-18 -2 -20 -10" fill="none" stroke="${C.ink}" stroke-width="1.2" ${ns}/>` +
      e(0, -5, 8, 5, fill) +
      e(6, -9, 3.6, 3.6, C.blush) +
      e(7, -6, 4.5, 3.6, fill) +
      `<circle cx="9" cy="-7" r="1" fill="${C.ink}"/><circle cx="11.5" cy="-5.6" r="0.9" fill="${C.rose}"/>`;
  }
  return `<g transform="translate(${n(x)} ${n(groundY)}) scale(${n(facing * s)} ${n(s)})">${inner}</g>`;
}

/** A small crayfish climbing from the water. */
export function crayfish(x: number, y: number, s: number): string {
  const d = 'M0 -12 Q-4 -2 -3 6 Q0 12 3 6 Q4 -2 0 -12 Z';
  const claws = 'M-2 -10 Q-10 -14 -9 -22 Q-6 -16 -3 -14 M2 -10 Q10 -14 9 -22 Q6 -16 3 -14';
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})"><path d="${d}" fill="${C.rose}" stroke="${C.ink}" stroke-width="${INK_W}" vector-effect="non-scaling-stroke"/><path d="${claws} M-3 0 L-8 2 M3 0 L8 2 M-3 4 L-7 7 M3 4 L7 7" fill="none" stroke="${C.ink}" stroke-width="${INK_W}" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>`;
}

/** A cosy armchair throne behind a seated cat of standing height h. */
export function throne(x: number, groundY: number, h: number, fill: string, trim: string = C.butter): string {
  const w = h * 0.3;
  const top = groundY - h * 0.98;
  return `<g>${inked(`M${n(x - w)} ${n(groundY)} V${n(top + w * 0.6)} Q${n(x - w)} ${n(top)} ${n(x)} ${n(top - w * 0.15)} Q${n(x + w)} ${n(top)} ${n(x + w)} ${n(top + w * 0.6)} V${n(groundY)} Z`, fill)}${heart(x, top + w * 0.35, w * 0.022 * 10 * 0.5, trim)}${inked(rrect(x - w - 10, groundY - h * 0.36, 16, h * 0.36, 7), fill)}${inked(rrect(x + w - 6, groundY - h * 0.36, 16, h * 0.36, 7), fill)}${circle(x - w - 2, groundY - h * 0.36, 6, trim)}${circle(x + w + 2, groundY - h * 0.36, 6, trim)}</g>`;
}

export { n, poly, rng, def, linear, radial };
