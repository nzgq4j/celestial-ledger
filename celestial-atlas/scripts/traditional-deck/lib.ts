// Drawing library for the Traditional deck: a classic early-20th-century
// woodcut tarot. Cream card, thin rounded black frame, a numeral box at the
// top, a title banner at the bottom, bold black outlines, flat vintage colour
// and light hatching for shade. Every figure and scene is drawn here; nothing
// is traced from a published deck.
import { def, n, poly, rng, svgDoc } from '../deck-kit/core.ts';

export const C = {
  ink: '#1c1813',
  paper: '#f4e8c8',
  cream: '#efe0b8',
  white: '#fbf6e8',
  mustard: '#e2b23a',
  yellow: '#f2d46a',
  gold: '#d4a23a',
  orange: '#d9782f',
  brick: '#b5432e',
  red: '#c8502f',
  redDeep: '#8c2f22',
  blue: '#4f7cbf',
  bluePale: '#a9c4e2',
  navy: '#273f6a',
  night: '#1f2d4f',
  sage: '#8fae6e',
  green: '#4f7d3d',
  greenDeep: '#345a2c',
  grey: '#8d8c86',
  greyPale: '#c8c5ba',
  stone: '#b2ab9b',
  brown: '#8a5a33',
  brownPale: '#c8955c',
  purple: '#6b4f88',
  rose: '#d98a8a',
  black: '#1c1813',
} as const;

export const SKIN = ['#f2cda6', '#e2b48a', '#c48a5c', '#8e5a38'] as const;
export const HAIR = ['#3a2614', '#7a4a22', '#d8b25a', '#1c1813', '#cfcac0', '#a8482a'] as const;

/** The ink line used across the deck. */
export const INK = 2.2;
export const ink = (w = INK) => `stroke="${C.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;

/** Diagonal hatching in ink, for woodcut shade. */
export function hatch(gap = 5, angle = 45): string {
  const id = `h${gap}-${angle}`;
  return def(
    id,
    `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><path d="M0 0 V${gap}" stroke="${C.ink}" stroke-width="0.9"/></pattern>`,
  );
}

/** A shape filled with hatching, for shade over a flat fill. */
export const shade = (d: string, opacity = 0.45, gap = 5, angle = 45) => `<path d="${d}" fill="${hatch(gap, angle)}" opacity="${opacity}"/>`;

/** A two-tone stroke: ink outline with colour inside. */
export function limb(d: string, w: number, color: string): string {
  return `<path d="${d}" stroke="${C.ink}" stroke-width="${n(w + INK * 2)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}

/* ---------- The card frame ---------- */

/** Picture area. */
export const PX = 18;
export const PY = 18;
export const PW = 264;
export const PH = 396;
export const PB = PY + PH; // 414

const SERIF = `font-family="Georgia,'Times New Roman',serif"`;
const CONDENSED = `font-family="'Oswald','Arial Narrow','Roboto Condensed','Helvetica Neue',Arial,sans-serif"`;

export interface CardSpec {
  /** Numeral shown in the top box; empty for none. */
  label: string;
  /** Card title shown in the bottom banner. */
  title: string;
  body: string;
}

export function card(spec: CardSpec): string {
  def('pic', `<clipPath id="pic"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}"/></clipPath>`);
  const title = spec.title.toUpperCase();
  const fs = title.length > 16 ? 20 : 23;
  const est = title.length * fs * 0.62;
  const fit = est > 244 ? ` textLength="244" lengthAdjust="spacingAndGlyphs"` : '';
  const label = spec.label
    ? (() => {
        const w = Math.max(44, 20 + spec.label.length * 12);
        return `<rect x="${n(150 - w / 2)}" y="9" width="${n(w)}" height="30" fill="${C.white}" ${ink(2.2)}/><text x="150" y="31" text-anchor="middle" ${SERIF} font-size="19" font-weight="700" fill="${C.ink}">${spec.label}</text>`;
      })()
    : '';
  return svgDoc(`<rect x="1.5" y="1.5" width="297" height="477" rx="13" fill="${C.paper}" stroke="${C.ink}" stroke-width="3"/>
<g clip-path="url(#pic)">${spec.body}</g>
<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="2" fill="none" stroke="${C.ink}" stroke-width="2.8"/>
${label}
<rect x="${PX}" y="422" width="${PW}" height="42" rx="3" fill="${C.white}" ${ink(2.6)}/>
<text x="150" y="${fs > 21 ? 452 : 450}" text-anchor="middle" ${CONDENSED} font-size="${fs}" font-weight="700" letter-spacing="0.5" fill="${C.ink}"${fit}>${title}</text>`);
}

/* ---------- Sky, land and water ---------- */

export function skyFill(color: string, bottom = PB, top = PY): string {
  return `<rect x="${PX}" y="${n(top)}" width="${PW}" height="${n(bottom - top)}" fill="${color}"/>`;
}

/** A flat sky with a band of hatching at the top, as in an old print. */
export function sky(color: string, bottom = PB, hatchTop = true): string {
  return skyFill(color, bottom) + (hatchTop ? `<rect x="${PX}" y="${PY}" width="${PW}" height="46" fill="${hatch(6, 0)}" opacity="0.18"/>` : '');
}

export function ground(top: number, fill: string, tufts = true, seed = 7): string {
  let grass = '';
  if (tufts) {
    const r = rng(seed);
    for (let i = 0; i < 9; i++) {
      const x = 30 + r() * 240;
      const y = top + 10 + r() * (PB - top - 16);
      grass += `M${n(x - 4)} ${n(y)} l2 -6 M${n(x)} ${n(y)} l0 -7 M${n(x + 4)} ${n(y)} l-2 -6 `;
    }
  }
  return `<path d="M${PX} ${n(top)} H${PX + PW} V${PB} H${PX} Z" fill="${fill}" ${ink(2)}/>${grass ? `<path d="${grass}" stroke="${C.ink}" stroke-width="1" opacity="0.6"/>` : ''}`;
}

/** Rolling hills along `base`. */
export function hills(base: number, fill: string, seed = 3, amp = 22): string {
  const r = rng(seed);
  let d = `M${PX - 4} ${PB} V${n(base)}`;
  let x = PX - 4;
  while (x < PX + PW + 4) {
    const w = 50 + r() * 50;
    d += ` Q${n(x + w / 2)} ${n(base - amp * (0.5 + r()))} ${n(x + w)} ${n(base + (r() - 0.5) * 8)}`;
    x += w;
  }
  return `<path d="${d} V${PB} Z" fill="${fill}" ${ink(2)}/>`;
}

/** Jagged mountains with snow caps. */
export function mountains(base: number, fill: string = C.bluePale, seed = 5, peaks = 4, height = 90, snow = true): string {
  const r = rng(seed);
  let out = '';
  const step = PW / (peaks - 0.5);
  for (let i = 0; i < peaks; i++) {
    const cx = PX + i * step + (r() - 0.3) * 30;
    const h = height * (0.6 + r() * 0.5);
    const w = step * (0.7 + r() * 0.4);
    const tip: [number, number] = [cx, base - h];
    out += `<path d="${poly([[cx - w, base], tip, [cx + w, base]], true)}" fill="${fill}" ${ink(2)}/>`;
    out += shade(poly([tip, [cx + w, base], [cx + w * 0.25, base]], true), 0.35);
    if (snow) out += `<path d="${poly([tip, [cx + w * 0.22, base - h * 0.75], [cx + w * 0.05, base - h * 0.8], [cx - w * 0.08, base - h * 0.72], [cx - w * 0.22, base - h * 0.76]], true)}" fill="${C.white}" ${ink(1.6)}/>`;
  }
  return out;
}

export function water(top: number, fill: string = C.blue, bottom = PB, seed = 9): string {
  const r = rng(seed);
  let waves = '';
  for (let y = top + 10; y < bottom - 4; y += 12) {
    for (let i = 0; i < 4; i++) {
      const x = PX + 10 + r() * (PW - 40);
      waves += `M${n(x)} ${n(y)} q6 -4 12 0 q6 4 12 0 `;
    }
  }
  return `<rect x="${PX}" y="${n(top)}" width="${PW}" height="${n(bottom - top)}" fill="${fill}" ${ink(2)}/><path d="${waves}" fill="none" stroke="${C.white}" stroke-width="1.4" opacity="0.8"/>`;
}

export function cloud(cx: number, cy: number, s: number, fill: string = C.white): string {
  const d = `M${n(cx - 40 * s)} ${n(cy + 10 * s)} q${n(-12 * s)} ${n(-16 * s)} ${n(6 * s)} ${n(-20 * s)} q${n(6 * s)} ${n(-18 * s)} ${n(26 * s)} ${n(-10 * s)} q${n(14 * s)} ${n(-14 * s)} ${n(30 * s)} ${n(2 * s)} q${n(20 * s)} ${n(-2 * s)} ${n(18 * s)} ${n(18 * s)} q${n(6 * s)} ${n(12 * s)} ${n(-10 * s)} ${n(10 * s)} Z`;
  return `<path d="${d}" fill="${fill}" ${ink(2)}/>`;
}

/** A sun with straight and wavy rays and a calm face. */
export function sun(cx: number, cy: number, r: number, face = true, rays = 16): string {
  let ray = '';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const len = i % 2 ? r * 0.55 : r * 0.85;
    const w = r * 0.12;
    const p = (rr: number, da: number): [number, number] => [cx + Math.cos(a + da) * rr, cy + Math.sin(a + da) * rr];
    ray += `<path d="${poly([p(r * 0.95, -w / r), p(r + len, 0), p(r * 0.95, w / r)], true)}" fill="${C.yellow}" ${ink(1.4)}/>`;
  }
  const f = face
    ? `<path d="M${n(cx - r * 0.42)} ${n(cy - r * 0.12)} q${n(r * 0.14)} ${n(-r * 0.1)} ${n(r * 0.28)} 0 M${n(cx + r * 0.14)} ${n(cy - r * 0.12)} q${n(r * 0.14)} ${n(-r * 0.1)} ${n(r * 0.28)} 0 M${n(cx)} ${n(cy - r * 0.05)} l${n(-r * 0.06)} ${n(r * 0.24)} h${n(r * 0.1)} M${n(cx - r * 0.22)} ${n(cy + r * 0.38)} q${n(r * 0.22)} ${n(r * 0.12)} ${n(r * 0.44)} 0" fill="none" ${ink(1.4)}/>`
    : '';
  return `${ray}<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${C.mustard}" ${ink()}/>${f}`;
}

/** A crescent moon. */
export function crescent(cx: number, cy: number, r: number, fill: string = C.yellow, turn = 0): string {
  return `<path d="M${n(cx)} ${n(cy - r)} A${n(r)} ${n(r)} 0 1 0 ${n(cx)} ${n(cy + r)} A${n(r * 0.78)} ${n(r * 0.78)} 0 1 1 ${n(cx)} ${n(cy - r)} Z" fill="${fill}" ${ink(1.8)}${turn ? ` transform="rotate(${turn} ${n(cx)} ${n(cy)})"` : ''}/>`;
}

/** A pointed star with `points` rays. */
export function starShape(cx: number, cy: number, r: number, inner: number, points: number, fill: string = C.yellow, w = 1.6, offset = -Math.PI / 2): string {
  const p: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = offset + (i / (points * 2)) * Math.PI * 2;
    const rr = i % 2 ? inner : r;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return `<path d="${poly(p, true)}" fill="${fill}" ${ink(w)}/>`;
}

export function stars(seed: number, count: number, y0 = 30, y1 = 200, fill: string = C.yellow): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) out += starShape(28 + r() * 244, y0 + r() * (y1 - y0), 3 + r() * 3, 1.4, 4, fill, 0.9);
  return out;
}

export function rain(seed: number, count: number, y0 = 24, y1 = 410): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = PX + r() * PW;
    const y = y0 + r() * (y1 - y0);
    d += `M${n(x)} ${n(y)} l-4 12 `;
  }
  return `<path d="${d}" stroke="${C.ink}" stroke-width="1.2" opacity="0.55"/>`;
}

/* ---------- Plants ---------- */

export function rose(x: number, y: number, r: number, fill: string = C.red): string {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${ink(1.4)}/><path d="M${n(x - r * 0.5)} ${n(y)} q${n(r * 0.5)} ${n(-r * 0.7)} ${n(r)} 0 q${n(-r * 0.5)} ${n(r * 0.6)} ${n(-r)} 0 M${n(x)} ${n(y - r * 0.2)} a${n(r * 0.25)} ${n(r * 0.25)} 0 1 1 0.1 0" fill="none" ${ink(1)}/>`;
}

export function lily(x: number, y: number, s: number): string {
  return `<path d="M${n(x)} ${n(y + 20 * s)} V${n(y)}" ${ink(1.6)}/><path d="M${n(x)} ${n(y)} q${n(-8 * s)} ${n(-4 * s)} ${n(-6 * s)} ${n(-14 * s)} q${n(4 * s)} ${n(4 * s)} ${n(6 * s)} ${n(2 * s)} q${n(2 * s)} ${n(-6 * s)} ${n(6 * s)} ${n(-2 * s)} q${n(2 * s)} ${n(10 * s)} ${n(-6 * s)} ${n(14 * s)} Z" fill="${C.white}" ${ink(1.3)}/>`;
}

export function sunflower(x: number, y: number, r: number, stem = 40): string {
  return `<path d="M${n(x)} ${n(y)} V${n(y + stem)}" stroke="${C.green}" stroke-width="3"/><path d="M${n(x)} ${n(y + stem * 0.6)} q10 -8 16 -2 q-8 8 -16 2" fill="${C.green}" ${ink(1.2)}/>${starShape(x, y, r, r * 0.6, 12, C.yellow, 1.2)}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.45)}" fill="${C.brown}" ${ink(1.2)}/>`;
}

export function tree(x: number, base: number, h: number, leaf: string = C.green, fruit = '', seed = 4): string {
  const r = rng(seed);
  const cr = h * 0.36;
  let fr = '';
  if (fruit) for (let i = 0; i < 6; i++) fr += `<circle cx="${n(x + (r() - 0.5) * cr * 1.4)}" cy="${n(base - h + cr + (r() - 0.5) * cr * 1.2)}" r="${n(3.2)}" fill="${fruit}" ${ink(1)}/>`;
  return `<path d="M${n(x - 5)} ${n(base)} L${n(x - 3)} ${n(base - h + cr)} H${n(x + 3)} L${n(x + 5)} ${n(base)} Z" fill="${C.brown}" ${ink(1.8)}/><path d="M${n(x - cr)} ${n(base - h + cr * 1.1)} q${n(-cr * 0.3)} ${n(-cr * 0.9)} ${n(cr * 0.4)} ${n(-cr * 1.05)} q${n(cr * 0.5)} ${n(-cr * 0.7)} ${n(cr * 1.1)} ${n(-cr * 0.1)} q${n(cr * 0.9)} ${n(cr * 0.1)} ${n(cr * 0.5)} ${n(cr * 1.15)} Z" fill="${leaf}" ${ink(2)}/>${shade(`M${n(x + cr * 0.2)} ${n(base - h + cr * 0.2)} q${n(cr * 0.7)} ${n(cr * 0.2)} ${n(cr * 0.4)} ${n(cr * 0.9)} H${n(x)} Z`, 0.4)}${fr}`;
}

export function bush(x: number, base: number, s: number, fill: string = C.green): string {
  return `<path d="M${n(x - 22 * s)} ${n(base)} q${n(-6 * s)} ${n(-18 * s)} ${n(10 * s)} ${n(-22 * s)} q${n(8 * s)} ${n(-14 * s)} ${n(22 * s)} ${n(-2 * s)} q${n(14 * s)} ${n(2 * s)} ${n(12 * s)} ${n(24 * s)} Z" fill="${fill}" ${ink(1.8)}/>`;
}

/** A garland or wreath of leaves around an ellipse. */
export function wreath(cx: number, cy: number, rx: number, ry: number, leaves = 28, fill: string = C.green): string {
  let out = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="${C.ink}" stroke-width="5"/><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="${C.greenDeep}" stroke-width="2.6"/>`;
  for (let i = 0; i < leaves; i++) {
    const a = (i / leaves) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    const deg = (a * 180) / Math.PI + (i % 2 ? 40 : -40);
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="3.4" fill="${fill}" transform="rotate(${n(deg)} ${n(x)} ${n(y)})" ${ink(1.1)}/>`;
  }
  return out;
}

/* ---------- Buildings ---------- */

export function pillar(x: number, base: number, h: number, w: number, fill: string, letter = '', letterFill: string = C.ink): string {
  return `<rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ink()}/>${shade(`M${n(x + w * 0.15)} ${n(base - h)} H${n(x + w / 2)} V${n(base)} H${n(x + w * 0.15)} Z`, 0.35)}<rect x="${n(x - w / 2 - 6)}" y="${n(base - h - 14)}" width="${n(w + 12)}" height="14" fill="${fill}" ${ink()}/><rect x="${n(x - w / 2 - 6)}" y="${n(base - 12)}" width="${n(w + 12)}" height="12" fill="${fill}" ${ink()}/>${
    letter ? `<text x="${n(x)}" y="${n(base - h * 0.55)}" text-anchor="middle" ${SERIF} font-size="24" font-weight="700" fill="${letterFill}">${letter}</text>` : ''
  }`;
}

/** A castle on the horizon. */
export function castle(x: number, base: number, s: number, fill: string = C.stone): string {
  const crenels = (cx: number, top: number, w: number) => {
    let c = '';
    for (let i = 0; i < 3; i++) c += `<rect x="${n(cx - w / 2 + i * (w / 3) + 1)}" y="${n(top - 6 * s)}" width="${n(w / 3 - 3)}" height="${n(6 * s)}" fill="${fill}" ${ink(1.2)}/>`;
    return c;
  };
  const tw = 14 * s;
  return `${crenels(x - 18 * s, base - 46 * s, tw)}${crenels(x + 18 * s, base - 46 * s, tw)}<rect x="${n(x - 25 * s)}" y="${n(base - 46 * s)}" width="${n(tw)}" height="${n(46 * s)}" fill="${fill}" ${ink(1.6)}/><rect x="${n(x + 11 * s)}" y="${n(base - 46 * s)}" width="${n(tw)}" height="${n(46 * s)}" fill="${fill}" ${ink(1.6)}/><rect x="${n(x - 11 * s)}" y="${n(base - 30 * s)}" width="${n(22 * s)}" height="${n(30 * s)}" fill="${fill}" ${ink(1.6)}/>${crenels(x, base - 30 * s, 22 * s)}<path d="M${n(x - 4 * s)} ${n(base)} v${n(-9 * s)} a${n(4 * s)} ${n(4 * s)} 0 0 1 ${n(8 * s)} 0 v${n(9 * s)} Z" fill="${C.ink}"/>`;
}

/** A small town of gabled houses. */
export function town(x: number, base: number, s: number, seed = 2): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < 4; i++) {
    const hx = x + (i - 1.5) * 22 * s;
    const h = (18 + r() * 14) * s;
    const w = 18 * s;
    const fill = [C.cream, C.stone, C.white, C.brownPale][i % 4];
    out += `<rect x="${n(hx - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ink(1.4)}/><path d="${poly([[hx - w / 2 - 2, base - h], [hx, base - h - 12 * s], [hx + w / 2 + 2, base - h]], true)}" fill="${C.brick}" ${ink(1.4)}/><rect x="${n(hx - 2.5 * s)}" y="${n(base - h * 0.6)}" width="${n(5 * s)}" height="${n(6 * s)}" fill="${C.ink}"/>`;
  }
  return out;
}

/** A stone wall along `top`, full width. */
export function wall(top: number, bottom: number, fill: string = C.stone): string {
  let d = '';
  let row = 0;
  for (let y = top + 12; y < bottom; y += 12, row++) {
    d += `M${PX} ${n(y)} H${PX + PW} `;
    for (let x = PX + (row % 2 ? 12 : 0); x < PX + PW; x += 24) d += `M${n(x)} ${n(y - 12)} V${n(y)} `;
  }
  return `<rect x="${PX}" y="${n(top)}" width="${PW}" height="${n(bottom - top)}" fill="${fill}" ${ink(2)}/><path d="${d}" stroke="${C.ink}" stroke-width="1" opacity="0.6"/>`;
}

/** A throne seen from the front, behind a seated figure. */
export function throne(x: number, base: number, h: number, fill: string = C.stone, trim: string = C.mustard, motif = ''): string {
  const w = h * 0.25;
  const top = base - h;
  return `<path d="M${n(x - w)} ${n(base)} V${n(top + 18)} Q${n(x - w)} ${n(top)} ${n(x)} ${n(top)} Q${n(x + w)} ${n(top)} ${n(x + w)} ${n(top + 18)} V${n(base)} Z" fill="${fill}" ${ink()}/>${shade(`M${n(x + w * 0.4)} ${n(top + 8)} Q${n(x + w)} ${n(top + 4)} ${n(x + w)} ${n(top + 18)} V${n(base)} H${n(x + w * 0.4)} Z`, 0.35)}<path d="M${n(x - w + 7)} ${n(base)} V${n(top + 22)} Q${n(x - w + 7)} ${n(top + 7)} ${n(x)} ${n(top + 7)} Q${n(x + w - 7)} ${n(top + 7)} ${n(x + w - 7)} ${n(top + 22)} V${n(base)}" fill="none" stroke="${trim}" stroke-width="3"/>${motif}<rect x="${n(x - w - 10)}" y="${n(base - h * 0.36)}" width="${n(w * 2 + 20)}" height="12" fill="${fill}" ${ink()}/><rect x="${n(x - w - 12)}" y="${n(base - 8)}" width="${n(w * 2 + 24)}" height="10" fill="${fill}" ${ink(1.8)}/>`;
}

/* ---------- Figures ---------- */

export type Head = 'none' | 'crown' | 'hood' | 'wreath' | 'veil' | 'helmet' | 'cap' | 'mitre' | 'triple' | 'halo' | 'feather' | 'stars' | 'horns' | 'circlet' | 'band' | 'hat';

export interface Person {
  x: number;
  /** Ground line (for a rider, the bottom of the near foot). */
  y: number;
  /** Standing height. */
  h: number;
  pose?: 'stand' | 'sit' | 'kneel' | 'ride' | 'lie';
  /** Robe or tunic colour. */
  robe: string;
  /** A tunic to the knee shows the legs. */
  tunic?: boolean;
  legs?: string;
  shoes?: string;
  sleeves?: string;
  mantle?: string;
  belt?: string;
  skin?: string;
  hair?: string;
  long?: boolean;
  beard?: string;
  head?: Head;
  headColor?: string;
  left?: [number, number];
  right?: [number, number];
  stride?: number;
  /** Seen from behind: no face. */
  back?: boolean;
  eyesClosed?: boolean;
  /** Armour: plate lines on the robe and legs. */
  armour?: boolean;
  /** Robe trim or pattern colour along the hem. */
  trim?: string;
  /** Skeleton face. */
  skull?: boolean;
  /** Blindfold across the eyes. */
  blindfold?: boolean;
  wings?: string;
  /** Hands to the face, as in grief. */
  grief?: boolean;
}

export function person(f: Person): string {
  const pose = f.pose ?? 'stand';
  const k = pose === 'sit' ? 0.74 : pose === 'kneel' ? 0.7 : pose === 'ride' ? 0.78 : 1;
  const { x, h } = f;
  const g = f.y;
  const top = g - h * k;
  const hr = h * 0.068;
  const hy = top + hr;
  const ys = hy + hr + h * 0.035;
  const sw = h * 0.1;
  const yw = ys + h * 0.2;
  const skin = f.skin ?? SKIN[0];
  const hair = f.hair ?? HAIR[0];
  const legs = f.legs ?? (f.armour ? C.greyPale : C.brown);
  const shoes = f.shoes ?? C.ink;
  const sleeves = f.sleeves ?? f.robe;
  const out: string[] = [];

  if (f.wings) {
    const wing = (dir: number) =>
      `<path d="M${n(x + dir * sw * 0.5)} ${n(ys + 6)} C${n(x + dir * h * 0.55)} ${n(ys - h * 0.4)} ${n(x + dir * h * 0.5)} ${n(ys + h * 0.1)} ${n(x + dir * h * 0.42)} ${n(ys + h * 0.34)} C${n(x + dir * h * 0.3)} ${n(ys + h * 0.18)} ${n(x + dir * h * 0.2)} ${n(ys + h * 0.24)} ${n(x + dir * sw * 0.6)} ${n(ys + h * 0.18)} Z" fill="${f.wings}" ${ink()}/><path d="M${n(x + dir * h * 0.14)} ${n(ys + h * 0.02)} L${n(x + dir * h * 0.4)} ${n(ys - h * 0.14)} M${n(x + dir * h * 0.16)} ${n(ys + h * 0.1)} L${n(x + dir * h * 0.44)} ${n(ys + h * 0.06)} M${n(x + dir * h * 0.16)} ${n(ys + h * 0.17)} L${n(x + dir * h * 0.4)} ${n(ys + h * 0.22)}" ${ink(1.2)}/>`;
    out.push(wing(-1) + wing(1));
  }
  if (f.long) out.push(`<path d="M${n(x - hr * 1.05)} ${n(hy - hr * 0.3)} Q${n(x - hr * 1.6)} ${n(hy + hr * 2.6)} ${n(x - hr * 0.7)} ${n(hy + hr * 2.9)} H${n(x + hr * 0.7)} Q${n(x + hr * 1.6)} ${n(hy + hr * 2.6)} ${n(x + hr * 1.05)} ${n(hy - hr * 0.3)} Z" fill="${hair}" ${ink(1.8)}/>`);

  // Hem of the robe or tunic.
  const short = f.tunic || pose === 'ride';
  const hem = short ? yw + h * (pose === 'ride' ? 0.1 : 0.17) : g - (pose === 'stand' ? 1 : 0);
  const hw = short ? h * 0.13 : pose === 'sit' ? h * 0.23 : pose === 'kneel' ? h * 0.2 : h * 0.16;

  if (f.mantle) {
    const mh = short ? Math.min(g - 4, hem + h * 0.12) : hem;
    out.push(`<path d="M${n(x - sw * 1.05)} ${n(ys)} Q${n(x - hw * 1.4)} ${n((ys + mh) / 2)} ${n(x - hw * 1.3)} ${n(mh)} Q${n(x)} ${n(mh + 6)} ${n(x + hw * 1.3)} ${n(mh)} Q${n(x + hw * 1.4)} ${n((ys + mh) / 2)} ${n(x + sw * 1.05)} ${n(ys)} Z" fill="${f.mantle}" ${ink()}/>${shade(`M${n(x + sw * 0.6)} ${n(ys + 4)} Q${n(x + hw * 1.3)} ${n((ys + mh) / 2)} ${n(x + hw * 1.2)} ${n(mh - 2)} H${n(x + hw * 0.8)} Z`, 0.35)}`);
  }

  // Legs below a tunic.
  if (short) {
    const st = f.stride ?? 4;
    let d: string;
    let feet: [number, number][];
    if (pose === 'ride') {
      d = `M${n(x - 2)} ${n(hem - 4)} L${n(x + h * 0.1)} ${n(hem + h * 0.06)} L${n(x + h * 0.08)} ${n(g - 3)}`;
      feet = [[x + h * 0.08, g - 2]];
    } else if (pose === 'kneel') {
      d = `M${n(x - h * 0.04)} ${n(hem - 4)} L${n(x - h * 0.06)} ${n(g - 4)} L${n(x - h * 0.18)} ${n(g - 4)} M${n(x + h * 0.04)} ${n(hem - 4)} L${n(x + h * 0.12)} ${n(hem + h * 0.02)} L${n(x + h * 0.12)} ${n(g - 3)}`;
      feet = [[x - h * 0.2, g - 3], [x + h * 0.13, g - 2]];
    } else if (pose === 'sit') {
      d = `M${n(x - h * 0.05)} ${n(hem - 4)} L${n(x - h * 0.07)} ${n(g - 3)} M${n(x + h * 0.05)} ${n(hem - 4)} L${n(x + h * 0.07)} ${n(g - 3)}`;
      feet = [[x - h * 0.08, g - 2], [x + h * 0.08, g - 2]];
    } else {
      d = `M${n(x - h * 0.04)} ${n(hem - 4)} L${n(x - h * 0.05 - st)} ${n(g - 3)} M${n(x + h * 0.04)} ${n(hem - 4)} L${n(x + h * 0.05 + st)} ${n(g - 3)}`;
      feet = [[x - h * 0.06 - st, g - 2], [x + h * 0.06 + st, g - 2]];
    }
    out.push(limb(d, h * 0.05, legs));
    if (f.armour) out.push(`<path d="${d}" stroke="${C.ink}" stroke-width="${n(h * 0.05)}" stroke-dasharray="1 7" fill="none" opacity="0.5"/>`);
    for (const [fx, fy] of feet) out.push(`<ellipse cx="${n(fx + 2)}" cy="${n(fy - 2)}" rx="${n(h * 0.04)}" ry="${n(h * 0.018)}" fill="${shoes}" ${ink(1.4)}/>`);
  } else if (pose === 'stand' || pose === 'sit') {
    out.push(`<ellipse cx="${n(x - hw * 0.4)}" cy="${n(g)}" rx="${n(h * 0.038)}" ry="${n(h * 0.016)}" fill="${shoes}" ${ink(1.4)}/><ellipse cx="${n(x + hw * 0.4)}" cy="${n(g)}" rx="${n(h * 0.038)}" ry="${n(h * 0.016)}" fill="${shoes}" ${ink(1.4)}/>`);
  }

  // Robe body.
  const body = `M${n(x - sw)} ${n(ys)} H${n(x + sw)} Q${n(x + sw * 1.05)} ${n((ys + hem) / 2)} ${n(x + hw)} ${n(hem)} Q${n(x)} ${n(hem + 5)} ${n(x - hw)} ${n(hem)} Q${n(x - sw * 1.05)} ${n((ys + hem) / 2)} ${n(x - sw)} ${n(ys)} Z`;
  out.push(`<path d="${body}" fill="${f.robe}" ${ink()}/>`);
  out.push(shade(`M${n(x + sw * 0.35)} ${n(ys + 2)} H${n(x + sw)} Q${n(x + sw * 1.05)} ${n((ys + hem) / 2)} ${n(x + hw)} ${n(hem)} H${n(x + hw * 0.45)} Z`, 0.4));
  out.push(`<path d="M${n(x - hw * 0.3)} ${n(yw + 6)} L${n(x - hw * 0.45)} ${n(hem - 3)} M${n(x + hw * 0.15)} ${n(yw + 6)} L${n(x + hw * 0.2)} ${n(hem - 3)}" stroke="${C.ink}" stroke-width="1.1" opacity="0.55"/>`);
  if (f.trim) out.push(`<path d="M${n(x - hw + 2)} ${n(hem - 4)} Q${n(x)} ${n(hem + 1)} ${n(x + hw - 2)} ${n(hem - 4)}" fill="none" stroke="${f.trim}" stroke-width="4"/>`);
  if (f.armour) out.push(`<path d="M${n(x - sw * 0.9)} ${n(ys + h * 0.06)} Q${n(x)} ${n(ys + h * 0.09)} ${n(x + sw * 0.9)} ${n(ys + h * 0.06)} M${n(x - sw * 0.9)} ${n(ys + h * 0.12)} Q${n(x)} ${n(ys + h * 0.15)} ${n(x + sw * 0.9)} ${n(ys + h * 0.12)}" fill="none" ${ink(1.3)}/>`);
  if (f.belt) out.push(`<path d="M${n(x - sw * 0.98)} ${n(yw)} Q${n(x)} ${n(yw + 4)} ${n(x + sw * 0.98)} ${n(yw)}" fill="none" stroke="${C.ink}" stroke-width="6"/><path d="M${n(x - sw * 0.98)} ${n(yw)} Q${n(x)} ${n(yw + 4)} ${n(x + sw * 0.98)} ${n(yw)}" fill="none" stroke="${f.belt}" stroke-width="3.4"/>`);

  // Arms.
  const aw = h * 0.05;
  const arm = (sx: number, hand: [number, number]) => {
    const sy = ys + 4;
    const dir = hand[0] >= sx ? 1 : -1;
    const ex = (sx + hand[0]) / 2 + dir * h * 0.025;
    const ey = Math.max(sy + h * 0.05, (sy + hand[1]) / 2 + h * 0.035);
    return limb(`M${n(sx)} ${n(sy)} L${n(ex)} ${n(ey)} L${n(hand[0])} ${n(hand[1])}`, aw, sleeves) + `<circle cx="${n(hand[0])}" cy="${n(hand[1])}" r="${n(h * 0.026)}" fill="${skin}" ${ink(1.4)}/>`;
  };
  const restL: [number, number] = [x - sw * 1.1, yw + h * 0.06];
  const restR: [number, number] = [x + sw * 1.1, yw + h * 0.06];
  const griefL: [number, number] = [x - hr * 0.6, hy + hr * 0.2];
  const griefR: [number, number] = [x + hr * 0.6, hy + hr * 0.2];

  // Neck and head.
  out.push(`<rect x="${n(x - hr * 0.4)}" y="${n(hy + hr * 0.6)}" width="${n(hr * 0.8)}" height="${n(hr * 0.9)}" fill="${skin}" ${ink(1.4)}/>`);
  if (f.skull) {
    out.push(`<ellipse cx="${n(x)}" cy="${n(hy)}" rx="${n(hr * 0.92)}" ry="${n(hr)}" fill="${C.white}" ${ink()}/><ellipse cx="${n(x - hr * 0.36)}" cy="${n(hy - hr * 0.05)}" rx="${n(hr * 0.24)}" ry="${n(hr * 0.28)}" fill="${C.ink}"/><ellipse cx="${n(x + hr * 0.36)}" cy="${n(hy - hr * 0.05)}" rx="${n(hr * 0.24)}" ry="${n(hr * 0.28)}" fill="${C.ink}"/><path d="M${n(x)} ${n(hy + hr * 0.2)} l-2 4 h4 Z M${n(x - hr * 0.4)} ${n(hy + hr * 0.62)} H${n(x + hr * 0.4)} M${n(x - hr * 0.15)} ${n(hy + hr * 0.48)} V${n(hy + hr * 0.78)} M${n(x + hr * 0.15)} ${n(hy + hr * 0.48)} V${n(hy + hr * 0.78)}" fill="${C.ink}" ${ink(1.1)}/>`);
  } else if (f.back) {
    out.push(`<ellipse cx="${n(x)}" cy="${n(hy)}" rx="${n(hr * 0.94)}" ry="${n(hr)}" fill="${hair}" ${ink()}/>`);
  } else {
    out.push(`<ellipse cx="${n(x)}" cy="${n(hy)}" rx="${n(hr * 0.9)}" ry="${n(hr)}" fill="${skin}" ${ink()}/>`);
    out.push(`<path d="M${n(x - hr * 0.92)} ${n(hy - hr * 0.05)} Q${n(x - hr)} ${n(hy - hr * 1.25)} ${n(x)} ${n(hy - hr * 1.1)} Q${n(x + hr)} ${n(hy - hr * 1.25)} ${n(x + hr * 0.92)} ${n(hy - hr * 0.05)} Q${n(x + hr * 0.6)} ${n(hy - hr * 0.62)} ${n(x)} ${n(hy - hr * 0.55)} Q${n(x - hr * 0.6)} ${n(hy - hr * 0.62)} ${n(x - hr * 0.92)} ${n(hy - hr * 0.05)} Z" fill="${hair}" ${ink(1.5)}/>`);
    const ey = hy - hr * 0.02;
    if (f.blindfold) {
      out.push(`<path d="M${n(x - hr * 0.95)} ${n(ey - hr * 0.2)} H${n(x + hr * 0.95)} V${n(ey + hr * 0.22)} H${n(x - hr * 0.95)} Z" fill="${C.white}" ${ink(1.3)}/>`);
    } else if (f.eyesClosed) {
      out.push(`<path d="M${n(x - hr * 0.55)} ${n(ey)} q${n(hr * 0.17)} ${n(hr * 0.14)} ${n(hr * 0.34)} 0 M${n(x + hr * 0.21)} ${n(ey)} q${n(hr * 0.17)} ${n(hr * 0.14)} ${n(hr * 0.34)} 0" fill="none" ${ink(1.2)}/>`);
    } else {
      out.push(`<circle cx="${n(x - hr * 0.36)}" cy="${n(ey)}" r="${n(hr * 0.11)}" fill="${C.ink}"/><circle cx="${n(x + hr * 0.36)}" cy="${n(ey)}" r="${n(hr * 0.11)}" fill="${C.ink}"/><path d="M${n(x - hr * 0.56)} ${n(ey - hr * 0.3)} L${n(x - hr * 0.18)} ${n(ey - hr * 0.26)} M${n(x + hr * 0.18)} ${n(ey - hr * 0.26)} L${n(x + hr * 0.56)} ${n(ey - hr * 0.3)}" ${ink(1.1)}/>`);
    }
    out.push(`<path d="M${n(x)} ${n(ey + hr * 0.08)} L${n(x - hr * 0.08)} ${n(ey + hr * 0.36)} L${n(x + hr * 0.06)} ${n(ey + hr * 0.38)} M${n(x - hr * 0.24)} ${n(hy + hr * 0.6)} Q${n(x)} ${n(hy + hr * 0.68)} ${n(x + hr * 0.24)} ${n(hy + hr * 0.6)}" fill="none" ${ink(1.1)}/>`);
    if (f.beard) out.push(`<path d="M${n(x - hr * 0.88)} ${n(hy + hr * 0.05)} Q${n(x - hr * 0.8)} ${n(hy + hr * 1.7)} ${n(x)} ${n(hy + hr * 1.85)} Q${n(x + hr * 0.8)} ${n(hy + hr * 1.7)} ${n(x + hr * 0.88)} ${n(hy + hr * 0.05)} Q${n(x + hr * 0.5)} ${n(hy + hr * 0.85)} ${n(x)} ${n(hy + hr * 0.8)} Q${n(x - hr * 0.5)} ${n(hy + hr * 0.85)} ${n(x - hr * 0.88)} ${n(hy + hr * 0.05)} Z" fill="${f.beard}" ${ink(1.4)}/>`);
  }
  out.push(headwear(f.head ?? 'none', x, hy, hr, f.headColor ?? C.mustard));
  // Arms last so hands sit over the robe; grieving hands cover the face.
  out.push(arm(x - sw * 0.85, f.grief ? griefL : (f.left ?? restL)));
  out.push(arm(x + sw * 0.85, f.grief ? griefR : (f.right ?? restR)));
  return `<g>${out.join('')}</g>`;
}

function headwear(kind: Head, x: number, hy: number, hr: number, col: string): string {
  const t = hy - hr;
  switch (kind) {
    case 'crown':
      return `<path d="${poly([
        [x - hr * 0.95, t + hr * 0.4],
        [x - hr * 1.05, t - hr * 0.7],
        [x - hr * 0.5, t - hr * 0.1],
        [x, t - hr * 0.9],
        [x + hr * 0.5, t - hr * 0.1],
        [x + hr * 1.05, t - hr * 0.7],
        [x + hr * 0.95, t + hr * 0.4],
      ], true)}" fill="${col}" ${ink(1.8)}/><circle cx="${n(x)}" cy="${n(t + hr * 0.05)}" r="${n(hr * 0.15)}" fill="${C.red}" ${ink(1)}/>`;
    case 'circlet':
      return `<path d="M${n(x - hr * 0.92)} ${n(hy - hr * 0.45)} Q${n(x)} ${n(hy - hr * 0.8)} ${n(x + hr * 0.92)} ${n(hy - hr * 0.45)}" fill="none" stroke="${C.ink}" stroke-width="${n(INK + 3)}"/><path d="M${n(x - hr * 0.92)} ${n(hy - hr * 0.45)} Q${n(x)} ${n(hy - hr * 0.8)} ${n(x + hr * 0.92)} ${n(hy - hr * 0.45)}" fill="none" stroke="${col}" stroke-width="3"/>`;
    case 'band':
      return `<path d="M${n(x - hr * 0.95)} ${n(hy - hr * 0.35)} Q${n(x)} ${n(hy - hr * 0.7)} ${n(x + hr * 0.95)} ${n(hy - hr * 0.35)}" fill="none" stroke="${col}" stroke-width="${n(hr * 0.3)}"/>`;
    case 'hood':
      return `<path d="M${n(x - hr * 1.35)} ${n(hy + hr * 1.8)} Q${n(x - hr * 1.6)} ${n(t - hr * 0.6)} ${n(x)} ${n(t - hr * 0.75)} Q${n(x + hr * 1.6)} ${n(t - hr * 0.6)} ${n(x + hr * 1.35)} ${n(hy + hr * 1.8)} L${n(x + hr * 0.92)} ${n(hy + hr * 1.2)} Q${n(x + hr * 1.05)} ${n(t - hr * 0.1)} ${n(x)} ${n(t - hr * 0.2)} Q${n(x - hr * 1.05)} ${n(t - hr * 0.1)} ${n(x - hr * 0.92)} ${n(hy + hr * 1.2)} Z" fill="${col}" ${ink()}/>`;
    case 'veil':
      return `<path d="M${n(x - hr * 1.25)} ${n(hy + hr * 2.6)} Q${n(x - hr * 1.5)} ${n(t - hr * 0.35)} ${n(x)} ${n(t - hr * 0.35)} Q${n(x + hr * 1.5)} ${n(t - hr * 0.35)} ${n(x + hr * 1.25)} ${n(hy + hr * 2.6)} L${n(x + hr * 0.9)} ${n(hy + hr * 1.2)} Q${n(x + hr)} ${n(t)} ${n(x)} ${n(t - hr * 0.05)} Q${n(x - hr)} ${n(t)} ${n(x - hr * 0.9)} ${n(hy + hr * 1.2)} Z" fill="${col}" ${ink()}/>`;
    case 'helmet':
      return `<path d="M${n(x - hr * 1.05)} ${n(hy + hr * 0.1)} Q${n(x - hr * 1.15)} ${n(t - hr * 0.45)} ${n(x)} ${n(t - hr * 0.4)} Q${n(x + hr * 1.15)} ${n(t - hr * 0.45)} ${n(x + hr * 1.05)} ${n(hy + hr * 0.1)} L${n(x + hr * 0.9)} ${n(hy - hr * 0.35)} H${n(x - hr * 0.9)} Z" fill="${col}" ${ink()}/><path d="M${n(x)} ${n(t - hr * 0.4)} q${n(hr * 0.9)} ${n(-hr * 0.9)} ${n(hr * 1.6)} ${n(-hr * 0.2)} q${n(-hr * 0.7)} ${n(-hr * 0.1)} ${n(-hr * 1.6)} ${n(hr * 0.5)} Z" fill="${C.red}" ${ink(1.2)}/>`;
    case 'cap':
      return `<path d="M${n(x - hr * 1.05)} ${n(hy - hr * 0.3)} Q${n(x)} ${n(t - hr * 0.8)} ${n(x + hr * 1.05)} ${n(hy - hr * 0.3)} Z" fill="${col}" ${ink(1.6)}/><path d="M${n(x + hr * 0.2)} ${n(t - hr * 0.3)} q${n(hr * 1.2)} ${n(-hr * 1.1)} ${n(hr * 1.4)} ${n(hr * 0.2)}" fill="none" stroke="${C.red}" stroke-width="2.6"/>`;
    case 'hat':
      return `<ellipse cx="${n(x)}" cy="${n(t + hr * 0.25)}" rx="${n(hr * 1.6)}" ry="${n(hr * 0.35)}" fill="${col}" ${ink(1.6)}/><path d="M${n(x - hr * 0.8)} ${n(t + hr * 0.25)} Q${n(x - hr * 0.8)} ${n(t - hr * 0.9)} ${n(x)} ${n(t - hr * 0.9)} Q${n(x + hr * 0.8)} ${n(t - hr * 0.9)} ${n(x + hr * 0.8)} ${n(t + hr * 0.25)} Z" fill="${col}" ${ink(1.6)}/><path d="M${n(x + hr * 0.4)} ${n(t - hr * 0.4)} q${n(hr * 1.2)} ${n(-hr * 1.4)} ${n(hr * 1.8)} ${n(-hr * 0.6)}" fill="none" stroke="${C.red}" stroke-width="2.6"/>`;
    case 'feather':
      return `<path d="M${n(x - hr * 0.95)} ${n(hy - hr * 0.35)} Q${n(x)} ${n(hy - hr * 0.7)} ${n(x + hr * 0.95)} ${n(hy - hr * 0.35)}" fill="none" stroke="${C.green}" stroke-width="${n(hr * 0.3)}"/><path d="M${n(x + hr * 0.3)} ${n(t)} q${n(hr * 0.2)} ${n(-hr * 1.6)} ${n(hr * 1.4)} ${n(-hr * 2.1)} q${n(-hr * 0.1)} ${n(hr * 1.2)} ${n(-hr * 1.2)} ${n(hr * 2.1)} Z" fill="${C.red}" ${ink(1.3)}/>`;
    case 'wreath': {
      let leaves = '';
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + 0.25 + (i / 5) * (Math.PI - 0.5);
        const lx = x + Math.cos(a) * hr * 1.0;
        const ly = hy - hr * 0.1 + Math.sin(a) * hr * 1.0;
        leaves += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(hr * 0.3)}" ry="${n(hr * 0.13)}" fill="${col}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(lx)} ${n(ly)})" ${ink(1)}/>`;
      }
      return leaves;
    }
    case 'halo':
      return `<circle cx="${n(x)}" cy="${n(hy - hr * 0.2)}" r="${n(hr * 1.6)}" fill="none" stroke="${C.ink}" stroke-width="${n(INK + 2.6)}" opacity="0.9"/><circle cx="${n(x)}" cy="${n(hy - hr * 0.2)}" r="${n(hr * 1.6)}" fill="none" stroke="${col}" stroke-width="2.6"/>`;
    case 'mitre':
      return `<path d="M${n(x - hr * 0.85)} ${n(t + hr * 0.45)} L${n(x - hr * 0.7)} ${n(t - hr * 1.2)} L${n(x)} ${n(t - hr * 1.8)} L${n(x + hr * 0.7)} ${n(t - hr * 1.2)} L${n(x + hr * 0.85)} ${n(t + hr * 0.45)} Z" fill="${col}" ${ink()}/><path d="M${n(x - hr * 0.8)} ${n(t)} H${n(x + hr * 0.8)}" stroke="${C.mustard}" stroke-width="3"/>`;
    case 'triple': {
      let bands = '';
      for (let i = 0; i < 3; i++) bands += `<path d="M${n(x - hr * (0.82 - i * 0.12))} ${n(t + hr * 0.05 - i * hr * 0.55)} H${n(x + hr * (0.82 - i * 0.12))}" stroke="${C.ink}" stroke-width="5"/><path d="M${n(x - hr * (0.82 - i * 0.12))} ${n(t + hr * 0.05 - i * hr * 0.55)} H${n(x + hr * (0.82 - i * 0.12))}" stroke="${C.mustard}" stroke-width="3"/>`;
      return `<path d="M${n(x - hr * 0.9)} ${n(t + hr * 0.4)} Q${n(x - hr * 0.8)} ${n(t - hr * 1.9)} ${n(x)} ${n(t - hr * 2.1)} Q${n(x + hr * 0.8)} ${n(t - hr * 1.9)} ${n(x + hr * 0.9)} ${n(t + hr * 0.4)} Z" fill="${col}" ${ink()}/>${bands}`;
    }
    case 'stars': {
      let s = '';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        s += starShape(x + Math.cos(a) * hr * 1.7, hy + Math.sin(a) * hr * 1.7, hr * 0.26, hr * 0.11, 5, C.yellow, 0.8);
      }
      return s;
    }
    case 'horns':
      return `<path d="M${n(x - hr * 0.6)} ${n(t + hr * 0.25)} Q${n(x - hr * 1.7)} ${n(t - hr * 0.1)} ${n(x - hr * 1.25)} ${n(t - hr * 1.4)} Q${n(x - hr * 1.1)} ${n(t - hr * 0.4)} ${n(x - hr * 0.2)} ${n(t + hr * 0.1)} Z M${n(x + hr * 0.6)} ${n(t + hr * 0.25)} Q${n(x + hr * 1.7)} ${n(t - hr * 0.1)} ${n(x + hr * 1.25)} ${n(t - hr * 1.4)} Q${n(x + hr * 1.1)} ${n(t - hr * 0.4)} ${n(x + hr * 0.2)} ${n(t + hr * 0.1)} Z" fill="${col}" ${ink(1.6)}/>`;
    default:
      return '';
  }
}

/* ---------- Hand from a cloud ---------- */

/** A hand reaching from a cloud at the side, gripping at (x, y). */
export function cloudHand(x: number, y: number, side: 1 | -1 = 1, open = false, skin: string = SKIN[0]): string {
  const cx = x + side * 92;
  const arm = `M${n(cx - side * 20)} ${n(y + 6)} Q${n(x + side * 50)} ${n(y + 14)} ${n(x + side * 18)} ${n(y + 4)}`;
  const hand = open
    ? `<path d="M${n(x + side * 22)} ${n(y + 10)} q${n(-side * 20)} 4 ${n(-side * 34)} -4 q${n(side * 4)} -8 ${n(side * 14)} -6 q${n(side * 10)} -6 ${n(side * 20)} -2 Z" fill="${skin}" ${ink(1.8)}/>`
    : `<rect x="${n(x - 16)}" y="${n(y - 12)}" width="32" height="26" rx="9" fill="${skin}" ${ink(2)}/><path d="M${n(x - 16)} ${n(y - 4)} H${n(x + 16)} M${n(x - 16)} ${n(y + 4)} H${n(x + 16)}" ${ink(1.1)}/><path d="M${n(x - side * 16)} ${n(y + 2)} q${n(-side * 8)} -4 ${n(-side * 4)} -12" fill="${skin}" ${ink(1.6)}/>`;
  return `${limb(arm, 16, skin)}${hand}${cloud(cx, y + 10, 0.95, C.white)}${shade(`M${n(cx - 30)} ${n(y + 18)} H${n(cx + 30)} V${n(y + 24)} H${n(cx - 30)} Z`, 0.35)}`;
}

export { n, poly, rng };
