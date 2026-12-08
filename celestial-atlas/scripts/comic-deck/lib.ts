// Drawing library for the Silver Age deck: palette, the comic-panel frame,
// halftone and burst effects, city and desert scenery, original heroes in
// bold ink and flat colour, and animals. Every shape carries a black ink line.
import { def, linear, n, poly, rng, svgDoc } from '../deck-kit/core.ts';

export const C = {
  navy: '#12203f',
  blue: '#1c3f94',
  sky: '#3f6fd8',
  skyPale: '#9cc3f0',
  red: '#e2231a',
  redDeep: '#a3150f',
  yellow: '#ffd23f',
  gold: '#f2a91b',
  cream: '#fff4d6',
  black: '#0b0b14',
  white: '#ffffff',
  green: '#2f9e4f',
  greenPale: '#8fd18f',
  purple: '#6b3fa0',
  purplePale: '#b79be0',
  orange: '#f26b1d',
  tan: '#e8c07a',
  brown: '#8a5a2b',
  grey: '#9aa3b5',
  steel: '#cfd6e4',
  teal: '#1f9e9a',
  pink: '#f59bb0',
} as const;

export const SKIN = ['#f7d2b0', '#e8b088', '#c08055', '#8a5636'] as const;
export const HAIR = ['#2a1a10', '#7a3e1a', '#e0b04a', '#0b0b14', '#c8c8d0', '#b8401a'] as const;

/** Ink line width used across the deck. */
export const INK = 2.2;
const ink = (w = INK) => `stroke="${C.black}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;
export { ink };

/** A halftone dot fill: dots of `dot` on `bg` (transparent when omitted). */
export function halftone(dot: string, size = 6, r = 1.3, bg?: string): string {
  const id = `ht-${dot.slice(1)}-${size}-${String(r).replace('.', '_')}${bg ? `-${bg.slice(1)}` : ''}`;
  return def(
    id,
    `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ''}<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="${dot}"/></pattern>`,
  );
}

/** Points of a star or burst with `count` points around (cx, cy). */
export function burstPoints(cx: number, cy: number, r: number, inner: number, count: number, offset = -Math.PI / 2, jag = 0, seed = 1): [number, number][] {
  const rand = rng(seed);
  const p: [number, number][] = [];
  for (let i = 0; i < count * 2; i++) {
    const a = (i / (count * 2)) * Math.PI * 2 + offset;
    const rr = (i % 2 === 0 ? r : inner) * (1 + (jag ? (rand() - 0.5) * jag : 0));
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return p;
}

export function burst(cx: number, cy: number, r: number, inner: number, count: number, fill: string, w = INK, jag = 0.25, seed = 3): string {
  return `<path d="${poly(burstPoints(cx, cy, r, inner, count, -Math.PI / 2, jag, seed), true)}" fill="${fill}" ${ink(w)}/>`;
}

/** A five-pointed star. */
export function star5(cx: number, cy: number, r: number, fill: string, w = 1.6, inverted = false): string {
  return `<path d="${poly(burstPoints(cx, cy, r, r * 0.42, 5, inverted ? Math.PI / 2 : -Math.PI / 2), true)}" fill="${fill}" ${ink(w)}/>`;
}

/** Radiating speed lines around (cx, cy), from r0 outward. */
export function speedLines(cx: number, cy: number, r0: number, count: number, color: string = C.cream, opacity = 0.55, w = 2): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = r0 + (i % 3) * 8;
    d += `M${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)} L${n(cx + Math.cos(a) * 420)} ${n(cy + Math.sin(a) * 420)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" opacity="${opacity}"/>`;
}

/* ---------- The card frame ---------- */

export interface CardSpec {
  /** Numeral shown in the caption box; empty for none. */
  label: string;
  body: string;
  /** Markup drawn above the frame, such as a court card's suit badge. */
  top?: string;
  /** Gutter colour around the panel. */
  gutter?: string;
}

export const DISPLAY = `font-family="'Arial Black','Arial Bold',Impact,'Helvetica Neue',Arial,sans-serif"`;

export function card(spec: CardSpec): string {
  def('pic', '<clipPath id="pic"><rect x="20" y="20" width="260" height="440" rx="3"/></clipPath>');
  const label = spec.label
    ? (() => {
        const w = Math.max(46, 26 + spec.label.length * 12);
        return `<g transform="rotate(-2 150 20)"><rect x="${n(150 - w / 2 + 3)}" y="10" width="${n(w)}" height="26" fill="${C.black}"/><rect x="${n(150 - w / 2)}" y="7" width="${n(w)}" height="26" fill="${C.yellow}" ${ink(2.4)}/>
<text x="150" y="27" text-anchor="middle" ${DISPLAY} font-size="16" font-weight="900" letter-spacing="1" fill="${C.black}">${spec.label}</text></g>`;
      })()
    : '';
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${C.black}"/>
<rect x="6" y="6" width="288" height="468" rx="8" fill="${spec.gutter ?? C.cream}"/>
<rect x="12" y="12" width="276" height="456" rx="5" fill="${halftone(C.yellow, 7, 1.6)}" opacity="0.7"/>
<g clip-path="url(#pic)"><rect x="20" y="20" width="260" height="440" fill="${C.skyPale}"/>${spec.body}</g>
<rect x="20" y="20" width="260" height="440" rx="3" fill="none" stroke="${C.black}" stroke-width="3.4"/>
${label}${spec.top ?? ''}`);
}

/* ---------- Sky and ground ---------- */

export type SkyKind = 'day' | 'sunset' | 'night' | 'storm' | 'dawn' | 'dusk' | 'cosmic';

const SKIES: Record<SkyKind, [string, string, string]> = {
  // top, bottom, halftone dot colour
  day: ['#3f8fe0', '#bfe0fb', '#ffffff'],
  sunset: ['#f26b1d', '#ffd23f', '#e2231a'],
  night: ['#0b1838', '#24407e', '#3f6fd8'],
  storm: ['#24183e', '#4b3a78', '#6b3fa0'],
  dawn: ['#7a5cc0', '#f7b0a0', '#ffd23f'],
  dusk: ['#2a2a6e', '#e2667a', '#f26b1d'],
  cosmic: ['#12203f', '#3a2a7a', '#6b3fa0'],
};

export function sky(kind: SkyKind, bottom = 460): string {
  const [top, low, dot] = SKIES[kind];
  return `<rect x="20" y="20" width="260" height="${n(bottom - 20)}" fill="${linear(`sky-${kind}`, [
    [0, top],
    [1, low],
  ])}"/><rect x="20" y="${n(20 + (bottom - 20) * 0.45)}" width="260" height="${n((bottom - 20) * 0.55)}" fill="${halftone(dot, 6, 1.2)}" opacity="0.35"/>`;
}

export function stars(seed: number, count: number, y0 = 30, y1 = 220, color: string = C.yellow): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 26 + r() * 248;
    const y = y0 + r() * (y1 - y0);
    out += r() < 0.3 ? star5(x, y, 3 + r() * 3, color, 1) : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1 + r() * 1.2)}" fill="${C.cream}"/>`;
  }
  return out;
}

/** A comic sun with short ink rays; optional face. */
export function sun(cx: number, cy: number, r: number, face = false): string {
  const f = face
    ? `<circle cx="${n(cx - r * 0.32)}" cy="${n(cy - r * 0.15)}" r="${n(r * 0.08)}" fill="${C.black}"/><circle cx="${n(cx + r * 0.32)}" cy="${n(cy - r * 0.15)}" r="${n(r * 0.08)}" fill="${C.black}"/><path d="M${n(cx - r * 0.35)} ${n(cy + r * 0.25)} Q${n(cx)} ${n(cy + r * 0.55)} ${n(cx + r * 0.35)} ${n(cy + r * 0.25)}" fill="none" ${ink(1.8)}/>`
    : '';
  return `${burst(cx, cy, r * 1.45, r * 1.08, 16, C.yellow, INK, 0.1, 9)}<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${C.gold}" ${ink()}/><circle cx="${n(cx - r * 0.25)}" cy="${n(cy - r * 0.25)}" r="${n(r * 0.5)}" fill="${C.yellow}"/>${f}`;
}

/** A crescent moon open to the right, with an optional face. */
export function moon(cx: number, cy: number, r: number, face = false): string {
  const d = `M${n(cx)} ${n(cy - r)} A${n(r)} ${n(r)} 0 0 0 ${n(cx)} ${n(cy + r)} A${n(r * 0.5)} ${n(r)} 0 0 1 ${n(cx)} ${n(cy - r)} Z`;
  const f = face
    ? `<path d="M${n(cx - r * 0.75)} ${n(cy - r * 0.15)} q${n(r * 0.12)} ${n(-r * 0.1)} ${n(r * 0.24)} 0" fill="none" ${ink(1.6)}/><path d="M${n(cx - r * 0.72)} ${n(cy + r * 0.32)} q${n(r * 0.12)} ${n(r * 0.1)} ${n(r * 0.22)} 0" fill="none" ${ink(1.4)}/>`
    : '';
  return `<path d="${d}" fill="${C.cream}" ${ink()}/>${f}`;
}

/** Puffy comic cloud. */
export function cloud(cx: number, cy: number, s: number, fill: string = C.white): string {
  const d = `M${n(cx - 30 * s)} ${n(cy + 8 * s)} q${n(-12 * s)} 0 ${n(-10 * s)} ${n(-12 * s)} q${n(2 * s)} ${n(-12 * s)} ${n(16 * s)} ${n(-10 * s)} q${n(6 * s)} ${n(-14 * s)} ${n(22 * s)} ${n(-8 * s)} q${n(14 * s)} ${n(-8 * s)} ${n(24 * s)} ${n(4 * s)} q${n(14 * s)} ${n(0)} ${n(12 * s)} ${n(14 * s)} q${n(4 * s)} ${n(12 * s)} ${n(-10 * s)} ${n(12 * s)} Z`;
  return `<path d="${d}" fill="${fill}" ${ink(1.8)}/>`;
}

/** City skyline of flat, outlined towers with lit windows. */
export function city(base: number, seed: number, maxH = 120, palette: readonly string[] = [C.steel, C.grey, C.skyPale, C.cream], windows: string = C.yellow): string {
  const r = rng(seed);
  let out = '';
  let x = 14;
  while (x < 286) {
    const w = 20 + r() * 26;
    const h = 30 + r() * maxH;
    const top = base - h;
    const fill = palette[Math.floor(r() * palette.length)];
    out += `<rect x="${n(x)}" y="${n(top)}" width="${n(w)}" height="${n(h + 2)}" fill="${fill}" ${ink(1.8)}/>`;
    if (r() < 0.35) out += `<rect x="${n(x + w * 0.3)}" y="${n(top - 10)}" width="${n(w * 0.4)}" height="10" fill="${fill}" ${ink(1.6)}/>`;
    let win = '';
    for (let wy = top + 8; wy < base - 8; wy += 12) {
      for (let wx = x + 5; wx < x + w - 6; wx += 9) if (r() < 0.55) win += `<rect x="${n(wx)}" y="${n(wy)}" width="4" height="5"/>`;
    }
    out += `<g fill="${windows}" opacity="0.9">${win}</g>`;
    x += w + 2;
  }
  return out;
}

/** Rooftops with water tanks and chimneys, for the swords suit. */
export function rooftops(base: number, seed: number, fill: string = '#3a2f5c'): string {
  const r = rng(seed);
  let out = '';
  let x = 14;
  while (x < 286) {
    const w = 34 + r() * 40;
    const h = 18 + r() * 50;
    const top = base - h;
    out += `<rect x="${n(x)}" y="${n(top)}" width="${n(w)}" height="${n(h + 4)}" fill="${fill}" ${ink(1.8)}/><path d="M${n(x)} ${n(top + 4)} H${n(x + w)}" ${ink(1.2)}/>`;
    if (r() < 0.45) {
      const tx = x + 6 + r() * (w - 26);
      out += `<path d="M${n(tx + 2)} ${n(top)} V${n(top - 8)} M${n(tx + 16)} ${n(top)} V${n(top - 8)}" ${ink(1.6)}/><path d="M${n(tx)} ${n(top - 8)} V${n(top - 24)} Q${n(tx + 9)} ${n(top - 32)} ${n(tx + 18)} ${n(top - 24)} V${n(top - 8)} Z" fill="${C.brown}" ${ink(1.6)}/>`;
    } else if (r() < 0.5) {
      out += `<rect x="${n(x + w - 14)}" y="${n(top - 14)}" width="8" height="14" fill="${C.redDeep}" ${ink(1.4)}/>`;
    }
    x += w;
  }
  return out;
}

/** Desert mesas. */
export function mesas(base: number, seed: number, fill: string = '#c0562a'): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < 4; i++) {
    const x = 10 + i * 72 + r() * 20;
    const w = 50 + r() * 40;
    const h = 30 + r() * 50;
    out += `<path d="${poly(
      [
        [x, base],
        [x + 10, base - h],
        [x + w - 10, base - h],
        [x + w, base],
      ],
      true,
    )}" fill="${fill}" ${ink(1.8)}/><path d="M${n(x + 14)} ${n(base - h + 10)} H${n(x + w - 16)}" stroke="${C.black}" stroke-width="1" opacity="0.5"/>`;
  }
  return out;
}

/** Rolling ground band with halftone shading. */
export function ground(top: number, fill: string, dot: string = C.black, bottom = 460): string {
  return `<rect x="20" y="${n(top)}" width="260" height="${n(bottom - top)}" fill="${fill}"/><rect x="20" y="${n(top)}" width="260" height="${n(bottom - top)}" fill="${halftone(dot, 7, 1.2)}" opacity="0.18"/><path d="M20 ${n(top)} H280" ${ink()}/>`;
}

/** Bold comic sea with white crests. */
export function sea(top: number, bottom = 460, fill: string = C.sky): string {
  let crests = '';
  for (let y = top + 10, k = 0; y < bottom; y += 14 + k * 3, k++) {
    let d = `M20 ${n(y)}`;
    for (let x = 20; x < 280; x += 24) d += ` q6 -5 12 0 t12 0`;
    crests += `<path d="${d}" fill="none" stroke="${C.white}" stroke-width="2"/>`;
  }
  return `<rect x="20" y="${n(top)}" width="260" height="${n(bottom - top)}" fill="${fill}"/><rect x="20" y="${n(top)}" width="260" height="${n(bottom - top)}" fill="${halftone(C.navy, 6, 1.2)}" opacity="0.3"/>${crests}<path d="M20 ${n(top)} H280" ${ink()}/>`;
}

/** Rain streaks. */
export function rain(seed: number, count: number, color: string = C.skyPale, y0 = 20, y1 = 460): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = 20 + r() * 270;
    const y = y0 + r() * (y1 - y0);
    d += `M${n(x)} ${n(y)} l-3 12`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1.2" opacity="0.6"/>`;
}

/** A jagged lightning bolt from (x, y) downward. */
export function bolt(x: number, y: number, s: number, fill: string = C.yellow): string {
  return `<path d="${poly(
    [
      [x, y],
      [x - 12 * s, y + 34 * s],
      [x + 2 * s, y + 32 * s],
      [x - 10 * s, y + 70 * s],
      [x + 18 * s, y + 24 * s],
      [x + 4 * s, y + 26 * s],
      [x + 14 * s, y],
    ],
    true,
  )}" fill="${fill}" ${ink()}/>`;
}

/** A column or pillar with capital and base. */
export function pillar(x: number, base: number, h: number, w: number, fill: string, letter = '', letterFill: string = C.black): string {
  return `<rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ink()}/><rect x="${n(x - w / 2 - 5)}" y="${n(base - h - 10)}" width="${n(w + 10)}" height="12" fill="${fill}" ${ink()}/><rect x="${n(x - w / 2 - 5)}" y="${n(base - 10)}" width="${n(w + 10)}" height="10" fill="${fill}" ${ink()}/><path d="M${n(x - w / 4)} ${n(base - h + 6)} V${n(base - 14)} M${n(x + w / 4)} ${n(base - h + 6)} V${n(base - 14)}" stroke="${C.black}" stroke-width="1" opacity="0.45"/>${
    letter ? `<text x="${n(x)}" y="${n(base - h + 34)}" text-anchor="middle" ${DISPLAY} font-size="18" fill="${letterFill}">${letter}</text>` : ''
  }`;
}

/** A simple stone tower with battlements. */
export function tower(x: number, base: number, w: number, h: number, fill: string = C.steel): string {
  let crenels = '';
  for (let i = 0; i < 4; i++) crenels += `<rect x="${n(x - w / 2 + i * (w / 4) + 1)}" y="${n(base - h - 10)}" width="${n(w / 4 - 4)}" height="12" fill="${fill}" ${ink(1.6)}/>`;
  return `${crenels}<rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ink()}/><rect x="${n(x - 5)}" y="${n(base - h + 26)}" width="10" height="16" rx="5" fill="${C.black}"/>`;
}

/* ---------- Heroes ---------- */

export type Headwear = 'none' | 'helmet' | 'crown' | 'hood' | 'horns' | 'halo' | 'mitre' | 'triple' | 'stars' | 'veil' | 'skull' | 'circlet' | 'cap' | 'laurel' | 'winged';
export type ChestMark = 'none' | 'star' | 'diamond' | 'circle' | 'bolt' | 'sun' | 'moon' | 'heart' | 'eye' | 'triangle';

export interface Hero {
  x: number;
  /** Ground line the hero stands or sits on. */
  y: number;
  /** Standing height; seated and kneeling heroes are shorter in proportion. */
  h: number;
  /** Costume colour. */
  suit: string;
  /** Gloves, boots, belt and trunks. */
  accent: string;
  skin?: string;
  hair?: string;
  pose?: 'stand' | 'sit' | 'kneel' | 'fly';
  /** A gown to the ground, a short skirt, or tights. */
  dress?: 'gown' | 'skirt' | 'none';
  dressColor?: string;
  cape?: string;
  mask?: boolean;
  maskColor?: string;
  head?: Headwear;
  headColor?: string;
  mark?: ChestMark;
  markColor?: string;
  left?: [number, number];
  right?: [number, number];
  stride?: number;
  wings?: string;
  beard?: boolean;
  eyesClosed?: boolean;
  smile?: boolean;
  /** Long hair falling to the shoulders. */
  long?: boolean;
}

/** A two-tone stroke: ink outline with colour inside. */
function limb(d: string, w: number, color: string): string {
  return `<path d="${d}" stroke="${C.black}" stroke-width="${n(w + INK * 2)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}

function chestMark(kind: ChestMark, x: number, y: number, r: number, color: string): string {
  switch (kind) {
    case 'star':
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.cream}" ${ink(1.6)}/>${star5(x, y, r * 0.78, color, 1.2)}`;
    case 'diamond':
      return `<path d="${poly([
        [x, y - r * 1.1],
        [x + r * 0.9, y],
        [x, y + r * 1.1],
        [x - r * 0.9, y],
      ], true)}" fill="${color}" ${ink(1.6)}/>`;
    case 'circle':
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color}" ${ink(1.6)}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.45)}" fill="${C.cream}" ${ink(1.2)}/>`;
    case 'bolt':
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.cream}" ${ink(1.6)}/><path d="${poly([
        [x + r * 0.2, y - r * 0.8],
        [x - r * 0.45, y + r * 0.1],
        [x, y + r * 0.1],
        [x - r * 0.2, y + r * 0.8],
        [x + r * 0.45, y - r * 0.15],
        [x, y - r * 0.15],
      ], true)}" fill="${color}" ${ink(1)}/>`;
    case 'sun':
      return `${burst(x, y, r * 1.1, r * 0.75, 10, color, 1.4, 0, 1)}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.55)}" fill="${C.yellow}" ${ink(1.2)}/>`;
    case 'moon':
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.navy}" ${ink(1.6)}/>${moon(x + r * 0.1, y, r * 0.65)}`;
    case 'heart':
      return `<path d="M${n(x)} ${n(y + r * 0.9)} C${n(x - r * 1.4)} ${n(y)} ${n(x - r * 0.9)} ${n(y - r * 1.1)} ${n(x)} ${n(y - r * 0.4)} C${n(x + r * 0.9)} ${n(y - r * 1.1)} ${n(x + r * 1.4)} ${n(y)} ${n(x)} ${n(y + r * 0.9)} Z" fill="${color}" ${ink(1.6)}/>`;
    case 'eye':
      return `<path d="M${n(x - r)} ${n(y)} Q${n(x)} ${n(y - r)} ${n(x + r)} ${n(y)} Q${n(x)} ${n(y + r)} ${n(x - r)} ${n(y)} Z" fill="${C.cream}" ${ink(1.4)}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.35)}" fill="${color}"/>`;
    case 'triangle':
      return `<path d="${poly([
        [x, y - r],
        [x + r, y + r * 0.8],
        [x - r, y + r * 0.8],
      ], true)}" fill="${color}" ${ink(1.6)}/>`;
    default:
      return '';
  }
}

export function hero(f: Hero): string {
  const pose = f.pose ?? 'stand';
  const k = pose === 'sit' ? 0.76 : pose === 'kneel' ? 0.72 : 1;
  const h = f.h;
  const x = f.x;
  const g = f.y;
  const top = g - h * k;
  const hr = h * 0.064;
  const hy = top + hr * 1.05;
  const ys = hy + hr + h * 0.04;
  const sw = h * 0.125;
  const yw = ys + h * 0.24;
  const ww = h * 0.072;
  const skin = f.skin ?? SKIN[0];
  const hair = f.hair ?? HAIR[0];
  const dress = f.dress ?? 'none';
  const out: string[] = [];

  // Wings and cape behind the body.
  if (f.wings) {
    const wing = (dir: number) =>
      `<path d="M${n(x + dir * sw * 0.5)} ${n(ys + 8)} C${n(x + dir * h * 0.5)} ${n(ys - h * 0.35)} ${n(x + dir * h * 0.42)} ${n(ys + h * 0.05)} ${n(x + dir * h * 0.36)} ${n(ys + h * 0.24)} C${n(x + dir * h * 0.28)} ${n(ys + h * 0.12)} ${n(x + dir * h * 0.2)} ${n(ys + h * 0.18)} ${n(x + dir * sw * 0.6)} ${n(ys + h * 0.16)} Z" fill="${f.wings}" ${ink()}/><path d="M${n(x + dir * h * 0.16)} ${n(ys + h * 0.02)} L${n(x + dir * h * 0.36)} ${n(ys - h * 0.12)} M${n(x + dir * h * 0.16)} ${n(ys + h * 0.08)} L${n(x + dir * h * 0.38)} ${n(ys + h * 0.04)}" ${ink(1.2)}/>`;
    out.push(wing(-1) + wing(1));
  }
  if (f.cape) {
    const flow = pose === 'fly' ? h * 0.32 : 0;
    const hem = pose === 'sit' ? g : pose === 'kneel' ? g : g - h * 0.05;
    out.push(
      `<path d="M${n(x - sw * 0.9)} ${n(ys + 2)} Q${n(x - h * 0.3 - flow)} ${n((ys + hem) / 2)} ${n(x - h * 0.26 - flow)} ${n(hem)} Q${n(x - flow * 0.5)} ${n(hem - 14)} ${n(x + h * 0.26 - flow * 0.2)} ${n(hem)} Q${n(x + h * 0.3)} ${n((ys + hem) / 2)} ${n(x + sw * 0.9)} ${n(ys + 2)} Z" fill="${f.cape}" ${ink()}/><path d="M${n(x - h * 0.1)} ${n(ys + h * 0.2)} L${n(x - h * 0.14 - flow * 0.6)} ${n(hem - 10)} M${n(x + h * 0.1)} ${n(ys + h * 0.2)} L${n(x + h * 0.12)} ${n(hem - 10)}" stroke="${C.black}" stroke-width="1" opacity="0.4"/>`,
    );
  }
  // Long hair behind the head.
  if (f.long) out.push(`<path d="M${n(x - hr * 1.1)} ${n(hy - hr * 0.2)} Q${n(x - hr * 1.5)} ${n(hy + hr * 2.4)} ${n(x - hr * 0.6)} ${n(hy + hr * 2.6)} H${n(x + hr * 0.6)} Q${n(x + hr * 1.5)} ${n(hy + hr * 2.4)} ${n(x + hr * 1.1)} ${n(hy - hr * 0.2)} Z" fill="${hair}" ${ink()}/>`);

  // Legs.
  const lw = h * 0.062;
  const st = f.stride ?? (pose === 'fly' ? 0 : 3);
  if (dress !== 'gown') {
    let legs = '';
    let boots = '';
    if (pose === 'sit') {
      const kx = h * 0.1;
      const ky = yw + h * 0.12;
      legs = `M${n(x - ww * 0.55)} ${n(yw + 6)} L${n(x - kx)} ${n(ky)} L${n(x - kx + 2)} ${n(g - 4)} M${n(x + ww * 0.55)} ${n(yw + 6)} L${n(x + kx)} ${n(ky)} L${n(x + kx - 2)} ${n(g - 4)}`;
      boots = `M${n(x - kx + 1)} ${n(ky + (g - ky) * 0.35)} L${n(x - kx + 2)} ${n(g - 4)} M${n(x + kx - 1)} ${n(ky + (g - ky) * 0.35)} L${n(x + kx - 2)} ${n(g - 4)}`;
    } else if (pose === 'kneel') {
      legs = `M${n(x - ww * 0.55)} ${n(yw + 6)} L${n(x - h * 0.12)} ${n(g - 6)} L${n(x - h * 0.24)} ${n(g - 4)} M${n(x + ww * 0.55)} ${n(yw + 6)} L${n(x + h * 0.16)} ${n(yw + h * 0.1)} L${n(x + h * 0.17)} ${n(g - 4)}`;
      boots = `M${n(x - h * 0.17)} ${n(g - 5)} L${n(x - h * 0.24)} ${n(g - 4)} M${n(x + h * 0.168)} ${n(yw + h * 0.17)} L${n(x + h * 0.17)} ${n(g - 4)}`;
    } else {
      const fx = pose === 'fly' ? 2 : st;
      legs = `M${n(x - ww * 0.5)} ${n(yw + 6)} L${n(x - ww * 0.55 - fx)} ${n(g - 4)} M${n(x + ww * 0.5)} ${n(yw + 6)} L${n(x + ww * 0.55 + fx)} ${n(g - 4)}`;
      const by = g - h * 0.17;
      boots = `M${n(x - ww * 0.53 - fx * 0.75)} ${n(by)} L${n(x - ww * 0.55 - fx)} ${n(g - 4)} M${n(x + ww * 0.53 + fx * 0.75)} ${n(by)} L${n(x + ww * 0.55 + fx)} ${n(g - 4)}`;
    }
    out.push(limb(legs, lw, f.suit));
    out.push(`<path d="${boots}" stroke="${f.accent}" stroke-width="${n(lw + 0.5)}" stroke-linecap="round" fill="none"/>`);
  }

  // Torso.
  const torso = poly(
    [
      [x - sw, ys],
      [x + sw, ys],
      [x + ww * 1.05, yw],
      [x + ww * 1.1, yw + h * 0.06],
      [x - ww * 1.1, yw + h * 0.06],
      [x - ww * 1.05, yw],
    ],
    true,
  );
  out.push(`<path d="${torso}" fill="${f.suit}" ${ink()}/>`);
  // Trunks.
  out.push(`<path d="${poly([
    [x - ww * 1.05, yw],
    [x + ww * 1.05, yw],
    [x + ww * 1.1, yw + h * 0.06],
    [x, yw + h * 0.08],
    [x - ww * 1.1, yw + h * 0.06],
  ], true)}" fill="${f.accent}" ${ink()}/>`);
  // Dress over the legs.
  if (dress !== 'none') {
    const dc = f.dressColor ?? f.suit;
    const hem = dress === 'gown' ? g - 2 : yw + h * 0.2;
    const hw = dress === 'gown' ? (pose === 'sit' ? h * 0.22 : h * 0.17) : h * 0.13;
    out.push(`<path d="M${n(x - ww * 1.05)} ${n(yw)} H${n(x + ww * 1.05)} L${n(x + hw)} ${n(hem)} Q${n(x)} ${n(hem + 6)} ${n(x - hw)} ${n(hem)} Z" fill="${dc}" ${ink()}/><path d="M${n(x - hw * 0.4)} ${n(yw + 10)} L${n(x - hw * 0.6)} ${n(hem - 4)} M${n(x + hw * 0.3)} ${n(yw + 10)} L${n(x + hw * 0.45)} ${n(hem - 4)}" stroke="${C.black}" stroke-width="1" opacity="0.4"/>`);
  }
  // Belt and chest emblem.
  out.push(`<rect x="${n(x - ww * 1.08)}" y="${n(yw - 4)}" width="${n(ww * 2.16)}" height="6" fill="${C.yellow}" ${ink(1.4)}/>`);
  out.push(chestMark(f.mark ?? 'none', x, ys + h * 0.1, h * 0.05, f.markColor ?? f.accent));
  // Shoulder shading.
  out.push(`<path d="M${n(x - sw + 3)} ${n(ys + 3)} L${n(x - ww)} ${n(yw - 6)}" stroke="${C.black}" stroke-width="1" opacity="0.35"/>`);

  // Arms: upper arm in costume, gloves at the forearm.
  const aw = h * 0.046;
  const arm = (sx: number, hand: [number, number]) => {
    const sy = ys + 5;
    const dir = hand[0] >= sx ? 1 : -1;
    const ex = (sx + hand[0]) / 2 + dir * h * 0.03;
    const ey = Math.max(sy + h * 0.04, (sy + hand[1]) / 2 + h * 0.04);
    const d = `M${n(sx)} ${n(sy)} L${n(ex)} ${n(ey)} L${n(hand[0])} ${n(hand[1])}`;
    const glove = `M${n(ex + (hand[0] - ex) * 0.35)} ${n(ey + (hand[1] - ey) * 0.35)} L${n(hand[0])} ${n(hand[1])}`;
    return limb(d, aw, f.suit) + `<path d="${glove}" stroke="${f.accent}" stroke-width="${n(aw + 0.6)}" stroke-linecap="round" fill="none"/><circle cx="${n(hand[0])}" cy="${n(hand[1])}" r="${n(h * 0.03)}" fill="${f.accent}" ${ink(1.6)}/>`;
  };
  out.push(arm(x - sw * 0.88, f.left ?? [x - sw * 1.15, yw + h * 0.08]));
  out.push(arm(x + sw * 0.88, f.right ?? [x + sw * 1.15, yw + h * 0.08]));

  // Neck and head.
  out.push(`<rect x="${n(x - hr * 0.42)}" y="${n(hy + hr * 0.6)}" width="${n(hr * 0.84)}" height="${n(hr * 0.9)}" fill="${skin}" ${ink(1.6)}/>`);
  if (f.head === 'skull') {
    out.push(`<circle cx="${n(x)}" cy="${n(hy)}" r="${n(hr)}" fill="${C.cream}" ${ink()}/><circle cx="${n(x - hr * 0.38)}" cy="${n(hy - hr * 0.05)}" r="${n(hr * 0.24)}" fill="${C.black}"/><circle cx="${n(x + hr * 0.38)}" cy="${n(hy - hr * 0.05)}" r="${n(hr * 0.24)}" fill="${C.black}"/><path d="M${n(x - hr * 0.4)} ${n(hy + hr * 0.55)} H${n(x + hr * 0.4)} M${n(x - hr * 0.15)} ${n(hy + hr * 0.4)} V${n(hy + hr * 0.7)} M${n(x + hr * 0.15)} ${n(hy + hr * 0.4)} V${n(hy + hr * 0.7)}" ${ink(1.2)}/>`);
  } else {
    out.push(`<ellipse cx="${n(x)}" cy="${n(hy)}" rx="${n(hr * 0.94)}" ry="${n(hr)}" fill="${skin}" ${ink()}/>`);
    // Hair cap.
    out.push(`<path d="M${n(x - hr * 0.95)} ${n(hy - hr * 0.05)} Q${n(x - hr)} ${n(hy - hr * 1.25)} ${n(x)} ${n(hy - hr * 1.12)} Q${n(x + hr)} ${n(hy - hr * 1.25)} ${n(x + hr * 0.95)} ${n(hy - hr * 0.05)} Q${n(x + hr * 0.6)} ${n(hy - hr * 0.6)} ${n(x + hr * 0.1)} ${n(hy - hr * 0.55)} Q${n(x - hr * 0.5)} ${n(hy - hr * 0.6)} ${n(x - hr * 0.95)} ${n(hy - hr * 0.05)} Z" fill="${hair}" ${ink(1.6)}/>`);
    const ey = hy - hr * 0.05;
    if (f.mask) {
      out.push(`<path d="M${n(x - hr * 0.98)} ${n(ey - hr * 0.22)} Q${n(x)} ${n(ey - hr * 0.4)} ${n(x + hr * 0.98)} ${n(ey - hr * 0.22)} L${n(x + hr * 0.9)} ${n(ey + hr * 0.28)} Q${n(x)} ${n(ey + hr * 0.12)} ${n(x - hr * 0.9)} ${n(ey + hr * 0.28)} Z" fill="${f.maskColor ?? C.black}" ${ink(1.4)}/>`);
      out.push(`<path d="M${n(x - hr * 0.62)} ${n(ey)} Q${n(x - hr * 0.4)} ${n(ey - hr * 0.16)} ${n(x - hr * 0.2)} ${n(ey)} Z M${n(x + hr * 0.2)} ${n(ey)} Q${n(x + hr * 0.4)} ${n(ey - hr * 0.16)} ${n(x + hr * 0.62)} ${n(ey)} Z" fill="${C.white}"/>`);
    } else if (f.eyesClosed) {
      out.push(`<path d="M${n(x - hr * 0.6)} ${n(ey)} q${n(hr * 0.2)} ${n(hr * 0.16)} ${n(hr * 0.4)} 0 M${n(x + hr * 0.2)} ${n(ey)} q${n(hr * 0.2)} ${n(hr * 0.16)} ${n(hr * 0.4)} 0" fill="none" ${ink(1.4)}/>`);
    } else {
      out.push(`<ellipse cx="${n(x - hr * 0.38)}" cy="${n(ey)}" rx="${n(hr * 0.11)}" ry="${n(hr * 0.16)}" fill="${C.black}"/><ellipse cx="${n(x + hr * 0.38)}" cy="${n(ey)}" rx="${n(hr * 0.11)}" ry="${n(hr * 0.16)}" fill="${C.black}"/>`);
    }
    // Brows, nose and mouth.
    out.push(`<path d="M${n(x - hr * 0.62)} ${n(ey - hr * 0.36)} L${n(x - hr * 0.18)} ${n(ey - hr * 0.28)} M${n(x + hr * 0.18)} ${n(ey - hr * 0.28)} L${n(x + hr * 0.62)} ${n(ey - hr * 0.36)} M${n(x)} ${n(ey + hr * 0.1)} L${n(x - hr * 0.08)} ${n(ey + hr * 0.36)} L${n(x + hr * 0.06)} ${n(ey + hr * 0.38)}" fill="none" ${ink(1.3)}/>`);
    out.push(
      f.smile === false
        ? `<path d="M${n(x - hr * 0.26)} ${n(hy + hr * 0.6)} H${n(x + hr * 0.26)}" ${ink(1.3)}/>`
        : `<path d="M${n(x - hr * 0.3)} ${n(hy + hr * 0.55)} Q${n(x)} ${n(hy + hr * 0.75)} ${n(x + hr * 0.3)} ${n(hy + hr * 0.55)}" fill="none" ${ink(1.3)}/>`,
    );
    if (f.beard) out.push(`<path d="M${n(x - hr * 0.9)} ${n(hy + hr * 0.1)} Q${n(x - hr * 0.8)} ${n(hy + hr * 1.5)} ${n(x)} ${n(hy + hr * 1.6)} Q${n(x + hr * 0.8)} ${n(hy + hr * 1.5)} ${n(x + hr * 0.9)} ${n(hy + hr * 0.1)} Q${n(x + hr * 0.5)} ${n(hy + hr * 0.9)} ${n(x)} ${n(hy + hr * 0.85)} Q${n(x - hr * 0.5)} ${n(hy + hr * 0.9)} ${n(x - hr * 0.9)} ${n(hy + hr * 0.1)} Z" fill="${hair}" ${ink(1.4)}/>`);
  }
  out.push(headwear(f.head ?? 'none', x, hy, hr, f.headColor ?? f.accent));
  return `<g>${out.join('')}</g>`;
}

function headwear(kind: Headwear, x: number, hy: number, hr: number, col: string): string {
  const t = hy - hr;
  switch (kind) {
    case 'helmet':
      return `<path d="M${n(x - hr * 1.08)} ${n(hy - hr * 0.1)} Q${n(x - hr * 1.15)} ${n(t - hr * 0.45)} ${n(x)} ${n(t - hr * 0.4)} Q${n(x + hr * 1.15)} ${n(t - hr * 0.45)} ${n(x + hr * 1.08)} ${n(hy - hr * 0.1)} Z" fill="${col}" ${ink()}/><path d="M${n(x - hr * 0.2)} ${n(t - hr * 0.38)} L${n(x)} ${n(t - hr * 1.2)} L${n(x + hr * 0.2)} ${n(t - hr * 0.38)} Z" fill="${C.red}" ${ink(1.4)}/>`;
    case 'winged':
      return `<path d="M${n(x - hr * 1.05)} ${n(hy - hr * 0.2)} Q${n(x - hr * 1.1)} ${n(t - hr * 0.4)} ${n(x)} ${n(t - hr * 0.35)} Q${n(x + hr * 1.1)} ${n(t - hr * 0.4)} ${n(x + hr * 1.05)} ${n(hy - hr * 0.2)} Z" fill="${col}" ${ink()}/><path d="M${n(x - hr)} ${n(hy - hr * 0.5)} q${n(-hr * 0.9)} ${n(-hr * 0.4)} ${n(-hr * 1.1)} ${n(-hr * 1.3)} q${n(hr * 0.6)} ${n(hr * 0.3)} ${n(hr * 1.1)} ${n(hr * 0.7)} Z M${n(x + hr)} ${n(hy - hr * 0.5)} q${n(hr * 0.9)} ${n(-hr * 0.4)} ${n(hr * 1.1)} ${n(-hr * 1.3)} q${n(-hr * 0.6)} ${n(hr * 0.3)} ${n(-hr * 1.1)} ${n(hr * 0.7)} Z" fill="${C.white}" ${ink(1.4)}/>`;
    case 'crown':
      return `<path d="${poly([
        [x - hr * 0.95, t + hr * 0.35],
        [x - hr * 1.05, t - hr * 0.75],
        [x - hr * 0.5, t - hr * 0.15],
        [x, t - hr * 0.95],
        [x + hr * 0.5, t - hr * 0.15],
        [x + hr * 1.05, t - hr * 0.75],
        [x + hr * 0.95, t + hr * 0.35],
      ], true)}" fill="${C.yellow}" ${ink()}/><circle cx="${n(x)}" cy="${n(t + hr * 0.02)}" r="${n(hr * 0.16)}" fill="${C.red}" ${ink(1)}/>`;
    case 'circlet':
      return `<path d="M${n(x - hr * 0.95)} ${n(hy - hr * 0.45)} Q${n(x)} ${n(hy - hr * 0.8)} ${n(x + hr * 0.95)} ${n(hy - hr * 0.45)}" fill="none" stroke="${C.black}" stroke-width="${n(INK + 3)}"/><path d="M${n(x - hr * 0.95)} ${n(hy - hr * 0.45)} Q${n(x)} ${n(hy - hr * 0.8)} ${n(x + hr * 0.95)} ${n(hy - hr * 0.45)}" fill="none" stroke="${C.yellow}" stroke-width="3"/>${star5(x, hy - hr * 0.72, hr * 0.3, col, 1.2)}`;
    case 'hood':
      return `<path d="M${n(x - hr * 1.4)} ${n(hy + hr * 1.7)} Q${n(x - hr * 1.6)} ${n(t - hr * 0.6)} ${n(x)} ${n(t - hr * 0.8)} Q${n(x + hr * 1.6)} ${n(t - hr * 0.6)} ${n(x + hr * 1.4)} ${n(hy + hr * 1.7)} L${n(x + hr * 0.95)} ${n(hy + hr * 1.2)} Q${n(x + hr * 1.05)} ${n(t - hr * 0.1)} ${n(x)} ${n(t - hr * 0.2)} Q${n(x - hr * 1.05)} ${n(t - hr * 0.1)} ${n(x - hr * 0.95)} ${n(hy + hr * 1.2)} Z" fill="${col}" ${ink()}/>`;
    case 'horns':
      return `<path d="M${n(x - hr * 0.6)} ${n(t + hr * 0.25)} Q${n(x - hr * 1.7)} ${n(t - hr * 0.1)} ${n(x - hr * 1.25)} ${n(t - hr * 1.4)} Q${n(x - hr * 1.1)} ${n(t - hr * 0.4)} ${n(x - hr * 0.2)} ${n(t + hr * 0.1)} Z M${n(x + hr * 0.6)} ${n(t + hr * 0.25)} Q${n(x + hr * 1.7)} ${n(t - hr * 0.1)} ${n(x + hr * 1.25)} ${n(t - hr * 1.4)} Q${n(x + hr * 1.1)} ${n(t - hr * 0.4)} ${n(x + hr * 0.2)} ${n(t + hr * 0.1)} Z" fill="${col}" ${ink(1.6)}/>`;
    case 'halo':
      return `<ellipse cx="${n(x)}" cy="${n(t - hr * 0.3)}" rx="${n(hr * 1.1)}" ry="${n(hr * 0.32)}" fill="none" stroke="${C.black}" stroke-width="${n(INK + 3)}"/><ellipse cx="${n(x)}" cy="${n(t - hr * 0.3)}" rx="${n(hr * 1.1)}" ry="${n(hr * 0.32)}" fill="none" stroke="${C.yellow}" stroke-width="3"/>`;
    case 'mitre':
      return `<path d="M${n(x - hr * 0.85)} ${n(t + hr * 0.4)} L${n(x - hr * 0.7)} ${n(t - hr * 1.2)} L${n(x)} ${n(t - hr * 1.8)} L${n(x + hr * 0.7)} ${n(t - hr * 1.2)} L${n(x + hr * 0.85)} ${n(t + hr * 0.4)} Z" fill="${col}" ${ink()}/><path d="M${n(x)} ${n(t - hr * 1.6)} V${n(t + hr * 0.3)}" ${ink(1.4)}/>`;
    case 'triple': {
      let bands = '';
      for (let i = 0; i < 3; i++) bands += `<path d="M${n(x - hr * (0.82 - i * 0.12))} ${n(t + hr * 0.05 - i * hr * 0.55)} H${n(x + hr * (0.82 - i * 0.12))}" stroke="${C.yellow}" stroke-width="3"/>`;
      return `<path d="M${n(x - hr * 0.9)} ${n(t + hr * 0.4)} Q${n(x - hr * 0.8)} ${n(t - hr * 1.9)} ${n(x)} ${n(t - hr * 2.1)} Q${n(x + hr * 0.8)} ${n(t - hr * 1.9)} ${n(x + hr * 0.9)} ${n(t + hr * 0.4)} Z" fill="${col}" ${ink()}/>${bands}${star5(x, t - hr * 2.2, hr * 0.3, C.yellow, 1)}`;
    }
    case 'stars': {
      let s = '';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        s += star5(x + Math.cos(a) * hr * 1.7, hy + Math.sin(a) * hr * 1.7, hr * 0.24, C.yellow, 0.9);
      }
      return s;
    }
    case 'veil':
      return `<path d="M${n(x - hr * 1.25)} ${n(hy + hr * 2.8)} Q${n(x - hr * 1.5)} ${n(t - hr * 0.4)} ${n(x)} ${n(t - hr * 0.4)} Q${n(x + hr * 1.5)} ${n(t - hr * 0.4)} ${n(x + hr * 1.25)} ${n(hy + hr * 2.8)} L${n(x + hr * 0.92)} ${n(hy + hr * 1.2)} Q${n(x + hr)} ${n(t)} ${n(x)} ${n(t - hr * 0.05)} Q${n(x - hr)} ${n(t)} ${n(x - hr * 0.92)} ${n(hy + hr * 1.2)} Z" fill="${col}" ${ink()}/>${moon(x + hr * 0.1, t - hr * 0.7, hr * 0.5)}`;
    case 'cap':
      return `<path d="M${n(x - hr * 1.05)} ${n(hy - hr * 0.35)} Q${n(x)} ${n(t - hr * 0.7)} ${n(x + hr * 1.05)} ${n(hy - hr * 0.35)} Z" fill="${col}" ${ink(1.6)}/><path d="M${n(x + hr * 0.3)} ${n(hy - hr * 0.55)} Q${n(x + hr * 1.5)} ${n(t - hr * 1.2)} ${n(x + hr * 1.2)} ${n(t - hr * 0.1)}" fill="none" stroke="${C.red}" stroke-width="2.4"/>`;
    case 'laurel': {
      let leaves = '';
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + 0.3 + (i / 4) * (Math.PI - 0.6);
        const lx = x + Math.cos(a) * hr * 1.02;
        const ly = hy - hr * 0.1 + Math.sin(a) * hr * 1.02;
        leaves += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(hr * 0.3)}" ry="${n(hr * 0.13)}" fill="${C.green}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(lx)} ${n(ly)})" ${ink(1)}/>`;
      }
      return leaves;
    }
    default:
      return '';
  }
}

/* ---------- Thrones and animals ---------- */

/** A throne behind a seated hero of standing height h. */
export function throne(x: number, base: number, h: number, fill: string, trim: string = C.yellow): string {
  const w = h * 0.26;
  const top = base - h * 0.98;
  return `<path d="M${n(x - w)} ${n(base)} V${n(top + 20)} Q${n(x - w)} ${n(top)} ${n(x)} ${n(top)} Q${n(x + w)} ${n(top)} ${n(x + w)} ${n(top + 20)} V${n(base)} Z" fill="${fill}" ${ink()}/><path d="M${n(x - w + 8)} ${n(base)} V${n(top + 26)} Q${n(x - w + 8)} ${n(top + 8)} ${n(x)} ${n(top + 8)} Q${n(x + w - 8)} ${n(top + 8)} ${n(x + w - 8)} ${n(top + 26)} V${n(base)}" fill="none" stroke="${trim}" stroke-width="3"/>${star5(x, top + 22, 9, trim, 1.4)}<rect x="${n(x - w - 10)}" y="${n(base - h * 0.34)}" width="${n(w * 2 + 20)}" height="14" fill="${fill}" ${ink()}/><rect x="${n(x - w - 10)}" y="${n(base - h * 0.34)}" width="${n(w * 2 + 20)}" height="14" fill="${halftone(C.black, 5, 1)}" opacity="0.25"/>`;
}

type Pt = [number, number];

/** Maps animal coordinates (facing right, ground at 0) onto the card. */
function mapper(x: number, g: number, s: number, facing: 1 | -1) {
  const P = (u: number, v: number): Pt => [x + facing * s * u, g + s * v];
  const path = (pts: Pt[], close = true) => poly(pts.map(([u, v]) => P(u, v)), close);
  const leg = (u0: number, v0: number, u1: number, v1: number, w: number, color: string, hoof: string = C.black) => {
    const [a, b] = P(u0, v0);
    const [c, d] = P(u1, v1);
    const [e, f2] = P(u1, v1 - 6);
    return limb(`M${n(a)} ${n(b)} L${n(c)} ${n(d)}`, w * s, color) + `<path d="M${n(e)} ${n(f2)} L${n(c)} ${n(d)}" stroke="${hoof}" stroke-width="${n(w * s + 1)}" stroke-linecap="round"/>`;
  };
  return { P, path, leg };
}

/** A horse in side view, facing right (1) or left (-1). */
export function horse(x: number, g: number, s: number, coat: string, mane: string, facing: 1 | -1 = 1): string {
  const { P, path, leg } = mapper(x, g, s, facing);
  const [bx, by] = P(0, -54);
  const [ex, ey] = P(49, -82);
  return (
    leg(-24, -46, -28, 0, 7, coat) +
    leg(18, -46, 22, 0, 7, coat) +
    `<path d="${path([
      [-34, -60],
      [-46, -44],
      [-44, -24],
      [-40, -42],
    ])}" fill="${mane}" ${ink(1.6)}/>` +
    `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(38 * s)}" ry="${n(17 * s)}" fill="${coat}" ${ink()}/>` +
    leg(-16, -44, -14, 0, 7, coat) +
    leg(26, -46, 30, 0, 7, coat) +
    `<path d="${path([
      [20, -66],
      [34, -88],
      [42, -96],
      [58, -84],
      [62, -74],
      [52, -72],
      [42, -78],
      [36, -52],
    ])}" fill="${coat}" ${ink()}/>` +
    `<path d="${path([
      [22, -66],
      [32, -88],
      [40, -98],
      [36, -90],
      [30, -70],
    ])}" fill="${mane}" ${ink(1.4)}/>` +
    `<path d="${path([
      [40, -95],
      [41, -105],
      [46, -96],
    ])}" fill="${coat}" ${ink(1.4)}/>` +
    `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(2 * s)}" fill="${C.black}"/>`
  );
}

/** A saddle blanket on a horse drawn with the same x, g, s, facing. */
export function saddle(x: number, g: number, s: number, fill: string, facing: 1 | -1 = 1): string {
  const { path } = mapper(x, g, s, facing);
  return `<path d="${path([
    [-14, -70],
    [12, -70],
    [14, -50],
    [-16, -50],
  ])}" fill="${fill}" ${ink(1.6)}/>`;
}

/** A small dog; `howl` lifts the head to the sky. */
export function dog(x: number, g: number, s: number, coat: string, facing: 1 | -1 = 1, howl = false): string {
  const { P, path, leg } = mapper(x, g, s, facing);
  const [bx, by] = P(0, -24);
  const head: Pt[] = howl
    ? [
        [12, -30],
        [16, -44],
        [24, -56],
        [30, -52],
        [24, -40],
        [22, -28],
      ]
    : [
        [12, -30],
        [18, -42],
        [28, -42],
        [36, -36],
        [34, -30],
        [22, -26],
      ];
  const ear: Pt[] = howl
    ? [
        [16, -42],
        [12, -52],
        [20, -46],
      ]
    : [
        [18, -40],
        [17, -50],
        [24, -42],
      ];
  const [nx, ny] = howl ? P(29, -53) : P(35, -34);
  return (
    leg(-12, -20, -14, 0, 4.5, coat) +
    leg(10, -20, 12, 0, 4.5, coat) +
    `<path d="M${n(P(-20, -26)[0])} ${n(P(-20, -26)[1])} Q${n(P(-30, -34)[0])} ${n(P(-30, -34)[1])} ${n(P(-28, -42)[0])} ${n(P(-28, -42)[1])}" fill="none" stroke="${C.black}" stroke-width="${n(5 * s + INK * 2)}" stroke-linecap="round"/><path d="M${n(P(-20, -26)[0])} ${n(P(-20, -26)[1])} Q${n(P(-30, -34)[0])} ${n(P(-30, -34)[1])} ${n(P(-28, -42)[0])} ${n(P(-28, -42)[1])}" fill="none" stroke="${coat}" stroke-width="${n(5 * s)}" stroke-linecap="round"/>` +
    `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(22 * s)}" ry="${n(9 * s)}" fill="${coat}" ${ink()}/>` +
    leg(-6, -20, -5, 0, 4.5, coat) +
    leg(16, -20, 19, 0, 4.5, coat) +
    `<path d="${path(head)}" fill="${coat}" ${ink()}/><path d="${path(ear)}" fill="${C.brown}" ${ink(1.4)}/><circle cx="${n(nx)}" cy="${n(ny)}" r="${n(1.8 * s)}" fill="${C.black}"/>`
  );
}

/** A lion with a full mane. */
export function lion(x: number, g: number, s: number, facing: 1 | -1 = 1): string {
  const { P, leg } = mapper(x, g, s, facing);
  const [bx, by] = P(-4, -34);
  const [hx, hy] = P(30, -46);
  const tail = (() => {
    const [a, b] = P(-38, -36);
    const [c, d] = P(-54, -20);
    const [e, f] = P(-50, -6);
    return `<path d="M${n(a)} ${n(b)} Q${n(c)} ${n(d)} ${n(e)} ${n(f)}" fill="none" ${ink(3)}/><circle cx="${n(e)}" cy="${n(f)}" r="${n(4 * s)}" fill="${C.brown}" ${ink(1.4)}/>`;
  })();
  return (
    tail +
    leg(-26, -28, -28, 0, 8, C.gold) +
    leg(14, -28, 16, 0, 8, C.gold) +
    `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(38 * s)}" ry="${n(16 * s)}" fill="${C.gold}" ${ink()}/>` +
    leg(-16, -26, -14, 0, 8, C.gold) +
    leg(22, -28, 26, 0, 8, C.gold) +
    burst(hx, hy, 22 * s, 15 * s, 14, C.orange, INK, 0.2, 5) +
    `<circle cx="${n(hx)}" cy="${n(hy)}" r="${n(12 * s)}" fill="${C.gold}" ${ink()}/>` +
    `<circle cx="${n(P(28, -50)[0])}" cy="${n(P(28, -50)[1])}" r="${n(1.6 * s)}" fill="${C.black}"/><circle cx="${n(P(36, -50)[0])}" cy="${n(P(36, -50)[1])}" r="${n(1.6 * s)}" fill="${C.black}"/>` +
    `<path d="M${n(P(31, -44)[0])} ${n(P(31, -44)[1])} l${n(facing * 2 * s)} ${n(2 * s)} l${n(facing * 2 * s)} ${n(-2 * s)} M${n(P(29, -39)[0])} ${n(P(29, -39)[1])} q${n(facing * 4 * s)} ${n(3 * s)} ${n(facing * 8 * s)} 0" fill="none" ${ink(1.2)}/>`
  );
}

/** A lying sphinx with a striped headdress. */
export function sphinx(x: number, g: number, s: number, coat: string, stripe: string, facing: 1 | -1 = 1): string {
  const { P, path } = mapper(x, g, s, facing);
  const [hx, hy] = P(14, -34);
  return (
    `<path d="${path([
      [-36, 0],
      [-34, -14],
      [-14, -20],
      [6, -18],
      [12, -8],
      [32, -6],
      [32, 0],
    ])}" fill="${coat}" ${ink()}/>` +
    `<path d="${path([
      [2, -16],
      [0, -32],
      [6, -46],
      [22, -46],
      [28, -32],
      [26, -16],
    ])}" fill="${stripe}" ${ink()}/>` +
    `<path d="M${n(P(4, -38)[0])} ${n(P(4, -38)[1])} L${n(P(1, -24)[0])} ${n(P(1, -24)[1])} M${n(P(24, -38)[0])} ${n(P(24, -38)[1])} L${n(P(27, -24)[0])} ${n(P(27, -24)[1])}" ${ink(1.2)}/>` +
    `<ellipse cx="${n(hx)}" cy="${n(hy)}" rx="${n(8 * s)}" ry="${n(10 * s)}" fill="${coat}" ${ink(1.6)}/>` +
    `<circle cx="${n(hx - 3 * s)}" cy="${n(hy - 2 * s)}" r="${n(1.3 * s)}" fill="${C.black}"/><circle cx="${n(hx + 3 * s)}" cy="${n(hy - 2 * s)}" r="${n(1.3 * s)}" fill="${C.black}"/><path d="M${n(hx - 3 * s)} ${n(hy + 4 * s)} H${n(hx + 3 * s)}" ${ink(1.2)}/>` +
    `<path d="M${n(P(-34, -10)[0])} ${n(P(-34, -10)[1])} Q${n(P(-46, -14)[0])} ${n(P(-46, -14)[1])} ${n(P(-42, -26)[0])} ${n(P(-42, -26)[1])}" fill="none" ${ink(2.4)}/>`
  );
}

/** A crayfish climbing out of the water. */
export function crayfish(x: number, y: number, s: number): string {
  const seg = (dy: number, w: number) => `<ellipse cx="${n(x)}" cy="${n(y + dy * s)}" rx="${n(w * s)}" ry="${n(3.4 * s)}" fill="${C.red}" ${ink(1.4)}/>`;
  return `<path d="M${n(x - 4 * s)} ${n(y - 8 * s)} L${n(x - 12 * s)} ${n(y - 18 * s)} M${n(x + 4 * s)} ${n(y - 8 * s)} L${n(x + 12 * s)} ${n(y - 18 * s)}" ${ink(2)}/><ellipse cx="${n(x - 13 * s)}" cy="${n(y - 22 * s)}" rx="${n(4 * s)}" ry="${n(6 * s)}" fill="${C.red}" ${ink(1.4)}/><ellipse cx="${n(x + 13 * s)}" cy="${n(y - 22 * s)}" rx="${n(4 * s)}" ry="${n(6 * s)}" fill="${C.red}" ${ink(1.4)}/>${seg(12, 3)}${seg(7, 4)}${seg(2, 5)}${seg(-4, 5.5)}<path d="M${n(x - 6 * s)} ${n(y)} l-6 3 M${n(x + 6 * s)} ${n(y)} l6 3 M${n(x - 6 * s)} ${n(y - 5 * s)} l-6 1 M${n(x + 6 * s)} ${n(y - 5 * s)} l6 1" ${ink(1.2)}/>`;
}

export { n, poly, rng, linear, def };
