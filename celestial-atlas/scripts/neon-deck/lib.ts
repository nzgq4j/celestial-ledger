// Drawing library for the Neon Circuit deck: palette, the chamfered circuit
// frame, night-city scenery, holographic figures and low-poly animals.
// Everything is line art on near-black, lit with a soft glow filter.
import { def, linear, n, poly, radial, rng, svgDoc } from '../deck-kit/core.ts';

export const C = {
  bg: '#05070c',
  deep: '#0a0f1c',
  panel: '#0d1420',
  dim: '#1b2a40',
  grid: '#3b2a7a',
  ink: '#c9fbff',
  white: '#effeff',
  cyan: '#4deeea',
  magenta: '#ff3df2',
  violet: '#8a5cff',
  amber: '#ffb547',
  green: '#5dff9d',
  red: '#ff4d6d',
  silhouette: '#0b1222',
} as const;

/** The glow filter; returns the filter reference for a group. */
export function glow(strength: 'soft' | 'strong' = 'soft'): string {
  const id = strength === 'soft' ? 'glow' : 'bloom';
  const sd = strength === 'soft' ? 1.6 : 4;
  return def(
    id,
    // A fixed user-space region: a bounding-box region would have zero height
    // for a perfectly horizontal line and hide it.
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1100" height="1300"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  );
}

/** A glowing group of strokes in one colour. */
export const lit = (color: string, w: number, inner: string, extra = ''): string =>
  `<g fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" filter="${glow()}"${extra}>${inner}</g>`;

/** A rectangle with cut corners, as a path. */
export function chamfer(x: number, y: number, w: number, h: number, c: number): string {
  return poly(
    [
      [x + c, y],
      [x + w - c, y],
      [x + w, y + c],
      [x + w, y + h - c],
      [x + w - c, y + h],
      [x + c, y + h],
      [x, y + h - c],
      [x, y + c],
    ],
    true,
  );
}

/* ---------- The card frame ---------- */

export interface CardSpec {
  /** Numeral shown in the top tag; empty for none. */
  label: string;
  body: string;
  /** Accent colour of the frame. */
  accent?: string;
  /** Markup drawn above the frame, such as a court card's suit badge. */
  top?: string;
}

const MONO = `font-family="ui-monospace,'SFMono-Regular',Menlo,Consolas,'Courier New',monospace"`;

/** Short circuit traces in the frame margin, the same on every card. */
function marginTraces(color: string): string {
  const r = rng(77);
  let d = '';
  let dots = '';
  for (let side = 0; side < 2; side++) {
    for (let y = 70; y < 420; y += 46 + Math.floor(r() * 30)) {
      const x0 = side ? 292 : 8;
      const x1 = side ? 284 : 16;
      const y1 = y + 10 + Math.floor(r() * 12);
      d += `M${x0} ${y} H${x1} V${y1}`;
      dots += `<circle cx="${x1}" cy="${y1}" r="1.4"/>`;
    }
  }
  return `<g opacity="0.75"><path d="${d}" fill="none" stroke="${color}" stroke-width="0.8"/><g fill="${color}">${dots}</g></g>`;
}

export function card(spec: CardSpec): string {
  const accent = spec.accent ?? C.cyan;
  def('pic', `<clipPath id="pic"><path d="${chamfer(20, 20, 260, 440, 12)}"/></clipPath>`);
  const label = spec.label
    ? (() => {
        const w = Math.max(46, 24 + spec.label.length * 10);
        return `<g><path d="${chamfer(150 - w / 2, 8, w, 24, 6)}" fill="${C.bg}" stroke="${accent}" stroke-width="1.2" filter="${glow()}"/>
<text x="150" y="25" text-anchor="middle" ${MONO} font-size="14" font-weight="700" letter-spacing="1.6" fill="${C.white}">${spec.label}</text></g>`;
      })()
    : '';
  const corners = [
    [8, 8, 1, 1],
    [292, 8, -1, 1],
    [8, 472, 1, -1],
    [292, 472, -1, -1],
  ]
    .map(([x, y, sx, sy]) => `M${x} ${y + sy * 22} V${y} H${x + sx * 22}`)
    .join('');
  return svgDoc(`<rect width="300" height="480" rx="12" fill="${C.bg}"/>
${marginTraces(C.dim)}
<path d="${chamfer(13, 13, 274, 454, 16)}" fill="none" stroke="${C.dim}" stroke-width="1"/>
${lit(accent, 1.6, `<path d="${corners}"/>`)}
<g clip-path="url(#pic)"><rect x="20" y="20" width="260" height="440" fill="${C.panel}"/>${spec.body}</g>
${lit(accent, 1.2, `<path d="${chamfer(20, 20, 260, 440, 12)}"/>`)}
${label}${spec.top ?? ''}`);
}

/* ---------- Sky and ground ---------- */

export type SkyKind = 'night' | 'dusk' | 'dawn' | 'teal' | 'void' | 'storm' | 'violet';

const SKIES: Record<SkyKind, [number, string][]> = {
  night: [
    [0, '#05070c'],
    [1, '#141d44'],
  ],
  dusk: [
    [0, '#0a0f2a'],
    [0.6, '#3a1460'],
    [1, '#a0237f'],
  ],
  dawn: [
    [0, '#0a1030'],
    [0.55, '#283a74'],
    [1, '#c86a3a'],
  ],
  teal: [
    [0, '#041018'],
    [1, '#0c4048'],
  ],
  void: [
    [0, '#030408'],
    [1, '#0b1020'],
  ],
  storm: [
    [0, '#06060e'],
    [1, '#251238'],
  ],
  violet: [
    [0, '#0a0820'],
    [1, '#3a2470'],
  ],
};

export function sky(kind: SkyKind, bottom = 460): string {
  return `<rect x="20" y="20" width="260" height="${n(bottom - 20)}" fill="${linear(`sky-${kind}`, SKIES[kind])}"/>`;
}

export function stars(seed: number, count: number, y0 = 30, y1 = 240, color: string = C.ink): string {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = 26 + r() * 248;
    const y = y0 + r() * (y1 - y0);
    const s = 0.5 + r() * 1.1;
    out += r() < 0.18 ? `<path d="M${n(x - s * 2)} ${n(y)} H${n(x + s * 2)} M${n(x)} ${n(y - s * 2)} V${n(y + s * 2)}"/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(s * 0.6)}"/>`;
  }
  return `<g fill="${color}" stroke="${color}" stroke-width="0.6" opacity="0.8">${out}</g>`;
}

/** A perspective grid floor from `horizon` to the bottom of the card. */
export function grid(horizon: number, color: string = C.violet, vx = 150, floor = '#07091a'): string {
  let d = '';
  const depth = 460 - horizon;
  for (let k = 1; k <= 9; k++) {
    const y = horizon + depth * Math.pow(k / 9, 2.1);
    d += `M20 ${n(y)} H280`;
  }
  for (let i = -10; i <= 10; i++) {
    const x = vx + i * 34;
    d += `M${n(vx + i * 2)} ${n(horizon)} L${n(x)} 460`;
  }
  return `<rect x="20" y="${n(horizon)}" width="260" height="${n(depth)}" fill="${floor}"/>
<g stroke="${color}" stroke-width="0.8" fill="none" opacity="0.7"><path d="${d}"/></g>
<path d="M20 ${n(horizon)} H280" stroke="${color}" stroke-width="1.4" filter="${glow()}"/>`;
}

/** A striped sunset disc, half sunk at `horizon` when given. */
export function sunDisc(cx: number, cy: number, r: number, top: string = C.amber, bottom: string = C.magenta): string {
  const grad = linear(`sun-${top.slice(1)}-${bottom.slice(1)}`, [
    [0, top],
    [1, bottom],
  ]);
  let cuts = '';
  for (let i = 0; i < 6; i++) {
    const y = cy + r * (0.12 + i * 0.15);
    const h = 1.2 + i * 1.1;
    cuts += `<rect x="${n(cx - r)}" y="${n(y)}" width="${n(r * 2)}" height="${n(h)}" fill="black"/>`;
  }
  const id = `sunmask-${Math.round(cx)}-${Math.round(cy)}`;
  def(id, `<mask id="${id}"><rect x="0" y="0" width="300" height="480" fill="white"/>${cuts}</mask>`);
  return `<g filter="${glow('strong')}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${grad}" mask="url(#${id})"/></g>`;
}

/** A crescent moon open to the right, outlined in light. */
export function moon(cx: number, cy: number, r: number, color: string = C.ink): string {
  const d = `M${n(cx)} ${n(cy - r)} A${n(r)} ${n(r)} 0 0 0 ${n(cx)} ${n(cy + r)} A${n(r * 0.45)} ${n(r)} 0 0 1 ${n(cx)} ${n(cy - r)} Z`;
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 1.9)}" fill="${radial('moonhalo', [
    [0, color, 0.25],
    [1, color, 0],
  ])}"/><path d="${d}" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="1.6" filter="${glow()}"/>`;
}

/** City silhouette with a lit roof line and a few windows. */
export function skyline(base: number, seed: number, color: string = C.cyan, maxH = 90, fill = '#070b16'): string {
  const r = rng(seed);
  let x = 20;
  let shape = `M20 ${n(base)}`;
  let windows = '';
  while (x < 280) {
    const w = 12 + r() * 22;
    const h = 16 + r() * maxH;
    const top = base - h;
    shape += ` V${n(top)} H${n(Math.min(280, x + w))}`;
    if (r() < 0.3) shape += ` V${n(top - 8)} H${n(Math.min(280, x + w) - 2)} V${n(top)}`;
    for (let k = 0; k < 4; k++) {
      if (r() < 0.55) {
        const wx = x + 3 + r() * (w - 6);
        const wy = top + 6 + r() * (h - 10);
        windows += `<rect x="${n(wx)}" y="${n(wy)}" width="2" height="1.4"/>`;
      }
    }
    x += w;
  }
  shape += ` V${n(base)} Z`;
  return `<path d="${shape}" fill="${fill}" stroke="${color}" stroke-width="1" stroke-opacity="0.8"/><g fill="${color}" opacity="0.75">${windows}</g>`;
}

/** Wireframe mountain ridge. */
export function mountains(base: number, seed: number, color: string = C.violet, height = 90): string {
  const r = rng(seed);
  const peaks: [number, number][] = [[20, base]];
  for (let x = 20; x < 280; ) {
    x += 26 + r() * 30;
    peaks.push([Math.min(280, x), base - height * (0.35 + r() * 0.65)]);
    x += 16 + r() * 18;
    peaks.push([Math.min(280, x), base - height * (0.1 + r() * 0.2)]);
  }
  peaks.push([280, base]);
  let inner = '';
  for (let i = 1; i < peaks.length - 1; i += 2) inner += `M${n(peaks[i][0])} ${n(peaks[i][1])} L${n(peaks[i][0] + (r() - 0.5) * 20)} ${n(base)}`;
  return `<path d="${poly(peaks, true)}" fill="#080b1a"/>${lit(color, 1.1, `<path d="${poly(peaks)}"/>`)}<path d="${inner}" stroke="${color}" stroke-width="0.6" opacity="0.5" fill="none"/>`;
}

/** Parallel sine lines for water. */
export function waves(y: number, color: string = C.cyan, rows = 5, x0 = 20, x1 = 280, amp = 3): string {
  let d = '';
  for (let k = 0; k < rows; k++) {
    const yy = y + k * (6 + k * 2);
    const a = amp * (1 + k * 0.3);
    d += `M${x0} ${n(yy)}`;
    for (let x = x0; x < x1; x += 20) d += ` q5 ${n(-a)} 10 0 t10 0`;
  }
  return `<g stroke="${color}" stroke-width="1" fill="none" opacity="0.8">${`<path d="${d}"/>`}</g>`;
}

/** Slanted rain streaks. */
export function rain(seed: number, count: number, color: string = C.cyan, y0 = 20, y1 = 460): string {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = 20 + r() * 270;
    const y = y0 + r() * (y1 - y0);
    const l = 6 + r() * 10;
    d += `M${n(x)} ${n(y)} l${n(-l * 0.25)} ${n(l)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="0.7" opacity="0.45"/>`;
}

/** A constellation-like network of nodes. */
export function network(seed: number, count: number, x0: number, y0: number, x1: number, y1: number, color: string = C.cyan): string {
  const r = rng(seed);
  const p: [number, number][] = [];
  for (let i = 0; i < count; i++) p.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)]);
  let d = '';
  for (let i = 1; i < p.length; i++) {
    const j = Math.floor(r() * i);
    d += `M${n(p[i][0])} ${n(p[i][1])} L${n(p[j][0])} ${n(p[j][1])}`;
  }
  return `<g opacity="0.6"><path d="${d}" stroke="${color}" stroke-width="0.6" fill="none"/><g fill="${color}">${p.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.5"/>`).join('')}</g></g>`;
}

/** Light rays from a point. */
export function rays(cx: number, cy: number, r: number, count: number, color: string, opacity = 0.25): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    d += `M${n(cx + Math.cos(a) * r * 0.25)} ${n(cy + Math.sin(a) * r * 0.25)} L${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1" opacity="${opacity}"/>`;
}

/** A server tower used as a pillar, with a letter on its cap. */
export function pillar(x: number, base: number, h: number, w: number, color: string, letter = ''): string {
  let slots = '';
  for (let y = base - h + 18; y < base - 8; y += 12) slots += `M${n(x - w / 2 + 4)} ${n(y)} H${n(x + w / 2 - 10)}`;
  let leds = '';
  for (let y = base - h + 18; y < base - 8; y += 12) leds += `<circle cx="${n(x + w / 2 - 6)}" cy="${n(y)}" r="1.3"/>`;
  return `<g><rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="#080d1a"/>
${lit(color, 1.2, `<rect x="${n(x - w / 2)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}"/>`)}
<path d="${slots}" stroke="${color}" stroke-width="0.7" opacity="0.6"/><g fill="${color}">${leds}</g>
${letter ? `<text x="${n(x)}" y="${n(base - h - 6)}" text-anchor="middle" ${MONO} font-size="13" font-weight="700" fill="${C.white}">${letter}</text>` : ''}</g>`;
}

/** A small star or sparkle. */
export function star(cx: number, cy: number, r: number, points = 8, color: string = C.white, inner = 0.4): string {
  const p: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return `<path d="${poly(p, true)}" fill="${color}" fill-opacity="0.35" stroke="${color}" stroke-width="1" filter="${glow()}"/>`;
}

/** A five-pointed star as connected lines (pentagram), radius r. */
export function pentagram(cx: number, cy: number, r: number, inverted = false): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i < 5; i++) {
    const a = ((i * 2) / 5) * Math.PI * 2 + (inverted ? Math.PI / 2 : -Math.PI / 2);
    p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return p;
}

/** A holographic ring (ellipse) seen in perspective. */
export function ring(cx: number, cy: number, rx: number, ry: number, color: string, w = 1.4): string {
  return lit(color, w, `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/>`);
}

/** A lightning bolt from (x, y) downward. */
export function bolt(x: number, y: number, s: number, color: string = C.white): string {
  const p: [number, number][] = [
    [x, y],
    [x - 10 * s, y + 30 * s],
    [x + 4 * s, y + 30 * s],
    [x - 8 * s, y + 66 * s],
    [x + 16 * s, y + 22 * s],
    [x + 2 * s, y + 22 * s],
    [x + 12 * s, y],
  ];
  return `<path d="${poly(p, true)}" fill="${color}" fill-opacity="0.85" stroke="${C.amber}" stroke-width="1" filter="${glow('strong')}"/>`;
}

/* ---------- Figures ---------- */

export type Headwear = 'none' | 'hood' | 'crown' | 'triple' | 'horns' | 'halo' | 'helmet' | 'stars' | 'veil' | 'circlet' | 'skull';

export interface Figure {
  x: number;
  /** Ground line the figure stands or sits on. */
  y: number;
  /** Standing height; seated and kneeling figures are shorter in proportion. */
  h: number;
  color: string;
  pose?: 'stand' | 'sit' | 'kneel';
  /** Robe to the ground, or tunic and legs. */
  robe?: boolean;
  head?: Headwear;
  /** Hand positions; arms are drawn from the shoulders. */
  left?: [number, number];
  right?: [number, number];
  /** A second colour for the belt and chest light. */
  trim?: string;
  wings?: string;
  cape?: string;
  /** Legs apart (walking or dancing). */
  stride?: number;
}

export function figure(f: Figure): string {
  const pose = f.pose ?? 'stand';
  const k = pose === 'sit' ? 0.74 : pose === 'kneel' ? 0.7 : 1;
  const h = f.h;
  const x = f.x;
  const g = f.y;
  const top = g - h * k;
  const hr = h * 0.075;
  const hy = top + hr;
  const ys = hy + hr + h * 0.05;
  const sw = h * 0.105;
  const yw = ys + h * 0.27;
  const robe = f.robe ?? true;
  const trim = f.trim ?? C.white;
  const col = f.color;
  const out: string[] = [];

  if (f.wings) {
    const wing = (dir: number) => {
      let d = '';
      for (let i = 0; i < 5; i++) {
        const a = (-70 + i * 22) * (Math.PI / 180);
        const len = h * (0.46 - i * 0.05);
        d += `M${n(x + dir * sw * 0.6)} ${n(ys + 6)} L${n(x + dir * (sw + Math.cos(a) * len))} ${n(ys + 6 + Math.sin(a) * len)}`;
      }
      const tip = [x + dir * (sw + h * 0.16), ys - h * 0.42] as [number, number];
      d += `M${n(x + dir * sw * 0.6)} ${n(ys + 6)} Q${n(x + dir * h * 0.4)} ${n(ys - h * 0.3)} ${n(tip[0])} ${n(tip[1])}`;
      return d;
    };
    out.push(lit(f.wings, 1, `<path d="${wing(-1)}${wing(1)}"/>`));
  }
  if (f.cape) {
    out.push(
      `<path d="M${n(x - sw)} ${n(ys)} L${n(x - h * 0.22)} ${n(g)} H${n(x + h * 0.22)} L${n(x + sw)} ${n(ys)} Z" fill="${C.silhouette}" stroke="${f.cape}" stroke-width="1.2" filter="${glow()}"/>`,
    );
  }

  // Legs (tunic) or robe.
  if (robe || pose !== 'stand') {
    const hem = pose === 'sit' ? h * 0.2 : pose === 'kneel' ? h * 0.18 : h * 0.15;
    const body = poly(
      [
        [x - sw, ys],
        [x + sw, ys],
        [x + sw * 0.8, yw],
        [x + hem, g - 2],
        [x - hem, g - 2],
        [x - sw * 0.8, yw],
      ],
      true,
    );
    out.push(`<path d="${body}" fill="${C.silhouette}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round" filter="${glow()}"/>`);
    // Circuit traces rising from the hem.
    let tr = '';
    let dots = '';
    [-0.55, 0, 0.55].forEach((t, i) => {
      const bx = x + t * hem;
      const ty = g - 2 - h * (0.12 + i * 0.05);
      tr += `M${n(bx)} ${n(g - 3)} V${n(ty)} L${n(bx + (t || 0.3) * 6)} ${n(ty - 6)}`;
      dots += `<circle cx="${n(bx + (t || 0.3) * 6)}" cy="${n(ty - 6)}" r="1.3"/>`;
    });
    out.push(`<path d="${tr}" stroke="${col}" stroke-width="0.7" fill="none" opacity="0.7"/><g fill="${col}" opacity="0.8">${dots}</g>`);
  } else {
    const st = f.stride ?? 0;
    const lw = h * 0.05;
    const legs = `M${n(x - sw * 0.45)} ${n(yw)} L${n(x - sw * 0.45 - st)} ${n(g - 2)} M${n(x + sw * 0.45)} ${n(yw)} L${n(x + sw * 0.45 + st)} ${n(g - 2)}`;
    out.push(
      `<path d="${legs}" stroke="${col}" stroke-width="${n(lw + 2.6)}" stroke-linecap="round" fill="none" filter="${glow()}"/><path d="${legs}" stroke="${C.silhouette}" stroke-width="${n(lw)}" stroke-linecap="round" fill="none"/>`,
    );
    const torso = poly(
      [
        [x - sw, ys],
        [x + sw, ys],
        [x + sw * 0.85, yw + 6],
        [x - sw * 0.85, yw + 6],
      ],
      true,
    );
    out.push(`<path d="${torso}" fill="${C.silhouette}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round" filter="${glow()}"/>`);
  }
  // Belt and chest light.
  out.push(`<path d="M${n(x - sw * 0.82)} ${n(yw)} H${n(x + sw * 0.82)}" stroke="${trim}" stroke-width="1.6" filter="${glow()}"/>`);
  out.push(`<circle cx="${n(x)}" cy="${n(ys + h * 0.09)}" r="${n(h * 0.018)}" fill="${trim}" filter="${glow()}"/>`);

  // Arms.
  const arm = (sx: number, hand: [number, number]) => {
    const sy = ys + 4;
    const ex = (sx + hand[0]) / 2 + (hand[0] > sx ? 1 : -1) * h * 0.02;
    const ey = Math.max(sy, hand[1]) - Math.abs(hand[1] - sy) * 0.15 + h * 0.03;
    const d = `M${n(sx)} ${n(sy)} Q${n(ex)} ${n(ey)} ${n(hand[0])} ${n(hand[1])}`;
    const aw = h * 0.038;
    return `<path d="${d}" stroke="${col}" stroke-width="${n(aw + 2.6)}" stroke-linecap="round" fill="none" filter="${glow()}"/><path d="${d}" stroke="${C.silhouette}" stroke-width="${n(aw)}" stroke-linecap="round" fill="none"/><circle cx="${n(hand[0])}" cy="${n(hand[1])}" r="${n(h * 0.022)}" fill="${col}"/>`;
  };
  out.push(arm(x - sw * 0.92, f.left ?? [x - sw * 1.2, yw + h * 0.08]));
  out.push(arm(x + sw * 0.92, f.right ?? [x + sw * 1.2, yw + h * 0.08]));

  // Head with a visor of light.
  out.push(`<rect x="${n(x - hr * 0.45)}" y="${n(hy + hr * 0.7)}" width="${n(hr * 0.9)}" height="${n(hr * 0.8)}" fill="${C.silhouette}" stroke="${col}" stroke-width="1"/>`);
  out.push(`<circle cx="${n(x)}" cy="${n(hy)}" r="${n(hr)}" fill="${C.silhouette}" stroke="${col}" stroke-width="1.4" filter="${glow()}"/>`);
  const head = f.head ?? 'none';
  if (head === 'skull') {
    out.push(
      `<g fill="${C.white}" filter="${glow()}"><circle cx="${n(x - hr * 0.38)}" cy="${n(hy - hr * 0.05)}" r="${n(hr * 0.22)}"/><circle cx="${n(x + hr * 0.38)}" cy="${n(hy - hr * 0.05)}" r="${n(hr * 0.22)}"/></g><path d="M${n(x - hr * 0.35)} ${n(hy + hr * 0.55)} H${n(x + hr * 0.35)} M${n(x - hr * 0.12)} ${n(hy + hr * 0.4)} V${n(hy + hr * 0.7)} M${n(x + hr * 0.12)} ${n(hy + hr * 0.4)} V${n(hy + hr * 0.7)}" stroke="${C.white}" stroke-width="0.8"/>`,
    );
  } else {
    out.push(`<path d="M${n(x - hr * 0.62)} ${n(hy - hr * 0.05)} H${n(x + hr * 0.62)}" stroke="${C.white}" stroke-width="${n(Math.max(1.4, hr * 0.28))}" stroke-linecap="round" filter="${glow()}"/>`);
  }
  out.push(headwear(head, x, hy, hr, col, trim));
  return `<g>${out.join('')}</g>`;
}

function headwear(kind: Headwear, x: number, hy: number, hr: number, col: string, trim: string): string {
  const t = hy - hr;
  switch (kind) {
    case 'hood':
    case 'skull':
      return lit(col, 1.4, `<path d="M${n(x - hr * 1.35)} ${n(hy + hr * 1.6)} Q${n(x - hr * 1.5)} ${n(t - hr * 0.5)} ${n(x)} ${n(t - hr * 0.7)} Q${n(x + hr * 1.5)} ${n(t - hr * 0.5)} ${n(x + hr * 1.35)} ${n(hy + hr * 1.6)}"/>`);
    case 'crown':
      return lit(
        trim,
        1.4,
        `<path d="${poly([
          [x - hr * 0.9, t + hr * 0.2],
          [x - hr * 0.9, t - hr * 0.7],
          [x - hr * 0.45, t - hr * 0.15],
          [x, t - hr * 0.9],
          [x + hr * 0.45, t - hr * 0.15],
          [x + hr * 0.9, t - hr * 0.7],
          [x + hr * 0.9, t + hr * 0.2],
        ])}"/>`,
      );
    case 'triple': {
      let d = '';
      for (let i = 0; i < 3; i++) d += `M${n(x - hr * (0.8 - i * 0.12))} ${n(t + hr * 0.1 - i * hr * 0.55)} H${n(x + hr * (0.8 - i * 0.12))}`;
      return lit(trim, 1.4, `<path d="M${n(x - hr * 0.8)} ${n(t + hr * 0.2)} Q${n(x - hr * 0.7)} ${n(t - hr * 1.7)} ${n(x)} ${n(t - hr * 2)} Q${n(x + hr * 0.7)} ${n(t - hr * 1.7)} ${n(x + hr * 0.8)} ${n(t + hr * 0.2)}${d}"/>`);
    }
    case 'horns':
      return lit(C.red, 1.6, `<path d="M${n(x - hr * 0.6)} ${n(t + hr * 0.3)} Q${n(x - hr * 1.6)} ${n(t - hr * 0.2)} ${n(x - hr * 1.2)} ${n(t - hr * 1.4)} M${n(x + hr * 0.6)} ${n(t + hr * 0.3)} Q${n(x + hr * 1.6)} ${n(t - hr * 0.2)} ${n(x + hr * 1.2)} ${n(t - hr * 1.4)}"/>`);
    case 'halo':
      return ring(x, t - hr * 0.3, hr * 1.1, hr * 0.32, trim, 1.2);
    case 'helmet':
      return lit(col, 1.4, `<path d="M${n(x - hr * 1.05)} ${n(hy + hr * 0.1)} Q${n(x - hr * 1.1)} ${n(t - hr * 0.4)} ${n(x)} ${n(t - hr * 0.35)} Q${n(x + hr * 1.1)} ${n(t - hr * 0.4)} ${n(x + hr * 1.05)} ${n(hy + hr * 0.1)} M${n(x)} ${n(t - hr * 0.35)} V${n(t - hr * 1.2)}"/>`);
    case 'stars': {
      let dots = '';
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        dots += `<circle cx="${n(x + Math.cos(a) * hr * 1.6)}" cy="${n(hy + Math.sin(a) * hr * 1.6)}" r="${n(Math.max(0.9, hr * 0.13))}"/>`;
      }
      return `<g fill="${trim}" filter="${glow()}">${dots}</g>`;
    }
    case 'veil':
      return lit(col, 1, `<path d="M${n(x - hr * 1.2)} ${n(hy + hr * 2.6)} Q${n(x - hr * 1.4)} ${n(t - hr * 0.3)} ${n(x)} ${n(t - hr * 0.3)} Q${n(x + hr * 1.4)} ${n(t - hr * 0.3)} ${n(x + hr * 1.2)} ${n(hy + hr * 2.6)}"/>`) +
        moon(x, t - hr * 0.6, hr * 0.5, trim);
    case 'circlet':
      return lit(trim, 1.2, `<path d="M${n(x - hr)} ${n(hy - hr * 0.45)} Q${n(x)} ${n(hy - hr * 0.75)} ${n(x + hr)} ${n(hy - hr * 0.45)}"/><circle cx="${n(x)}" cy="${n(hy - hr * 0.7)}" r="${n(hr * 0.16)}"/>`);
    default:
      return '';
  }
}

/* ---------- Thrones and animals ---------- */

/** A throne behind a seated figure of standing height h. */
export function throne(x: number, ground: number, h: number, color: string, trim: string = C.white): string {
  const w = h * 0.25;
  const top = ground - h * 0.95;
  let ribs = '';
  for (let i = 1; i < 4; i++) ribs += `M${n(x - w + i * (w / 2))} ${n(top + 14)} V${n(ground - h * 0.4)}`;
  return `<path d="${chamfer(x - w, top, w * 2, h * 0.95, 10)}" fill="#090e1c"/>${lit(color, 1.3, `<path d="${chamfer(x - w, top, w * 2, h * 0.95, 10)}"/>`)}<path d="${ribs}" stroke="${color}" stroke-width="0.6" opacity="0.5"/>${lit(trim, 1.2, `<path d="M${n(x - w - 8)} ${n(ground - h * 0.32)} H${n(x + w + 8)}"/>`)}<circle cx="${n(x)}" cy="${n(top + 10)}" r="4" fill="${trim}" filter="${glow()}"/>`;
}

export type Beast = 'dog' | 'lion' | 'horse' | 'sphinx';

const BEASTS: Record<Beast, { body: [number, number][]; head: [number, number][]; mane?: [number, number][]; legs: string; extra: string }> = {
  dog: {
    body: [
      [-22, -30],
      [14, -32],
      [20, -22],
      [16, -18],
      [-20, -18],
      [-26, -24],
    ],
    head: [
      [14, -32],
      [18, -44],
      [20, -54],
      [24, -45],
      [34, -40],
      [32, -34],
      [22, -29],
    ],
    legs: 'M-18 -18 L-20 0 M-12 -18 L-10 0 M10 -18 L8 0 M15 -19 L17 0',
    extra: 'M-25 -26 L-34 -38',
  },
  lion: {
    body: [
      [-34, -36],
      [18, -40],
      [26, -26],
      [20, -20],
      [-28, -20],
      [-38, -28],
    ],
    head: [[39.8, -35.5], [32.0, -31.0], [24.2, -35.5], [24.2, -44.5], [32.0, -49.0], [39.8, -44.5]],
    mane: [[49.0, -40.0], [43.1, -35.4], [44.0, -28.0], [36.6, -28.9], [32.0, -23.0], [27.4, -28.9], [20.0, -28.0], [20.9, -35.4], [15.0, -40.0], [20.9, -44.6], [20.0, -52.0], [27.4, -51.1], [32.0, -57.0], [36.6, -51.1], [44.0, -52.0], [43.1, -44.6]],
    legs: 'M-30 -20 L-32 0 M-22 -20 L-20 0 M12 -22 L10 0 M20 -22 L22 0',
    extra: 'M-38 -30 Q-50 -26 -48 -10 M-48 -10 l-3 -4 M-48 -10 l3 -3 M29 -40 h0.1 M35 -40 h0.1 M30 -35 Q32 -33 34 -35',
  },
  horse: {
    body: [
      [-34, -52],
      [22, -54],
      [30, -46],
      [26, -36],
      [-30, -36],
      [-38, -44],
    ],
    head: [
      [20, -54],
      [30, -76],
      [36, -88],
      [46, -80],
      [48, -73],
      [39, -72],
      [32, -50],
    ],
    legs: 'M-30 -36 L-32 -18 L-30 0 M-22 -36 L-20 -18 L-22 0 M16 -36 L18 -18 L16 0 M24 -38 L27 -18 L29 0',
    extra: 'M-38 -46 L-46 -30 L-44 -18 M34 -88 L33 -95 L38 -88 M22 -56 L32 -82',
  },
  sphinx: {
    body: [
      [-34, -14],
      [-10, -18],
      [8, -16],
      [12, -8],
      [30, -4],
      [30, 0],
      [-36, 0],
    ],
    head: [
      [4, -16],
      [2, -30],
      [8, -44],
      [20, -44],
      [26, -30],
      [24, -16],
    ],
    legs: 'M12 -4 H30',
    extra: 'M-34 -8 Q-44 -14 -40 -24 M6 -28 L2 -18 M22 -28 L26 -18 M10 -34 h2 M16 -34 h2 M12 -26 H16 M8 -44 L14 -50 L20 -44',
  },
};

/** A low-poly animal standing on `ground`, facing right (1) or left (-1). */
export function beast(kind: Beast, x: number, ground: number, s: number, color: string, facing: 1 | -1 = 1, howl = false): string {
  const b = BEASTS[kind];
  const head = howl ? `<g transform="rotate(-38 16 -32)"><path d="${poly(b.head, true)}"/></g>` : `<path d="${poly(b.head, true)}"/>`;
  return `<g transform="translate(${n(x)} ${n(ground)}) scale(${n(facing * s)} ${n(s)})" stroke-linejoin="round" stroke-linecap="round">
<g fill="${C.silhouette}" stroke="${color}" stroke-width="1.4" vector-effect="non-scaling-stroke" filter="${glow()}">${b.mane ? `<path d="${poly(b.mane, true)}" vector-effect="non-scaling-stroke"/>` : ''}<path d="${poly(b.body, true)}" vector-effect="non-scaling-stroke"/>${head.replace('<path ', '<path vector-effect="non-scaling-stroke" ')}</g>
<path d="${b.legs} ${b.extra}" fill="none" stroke="${color}" stroke-width="1.4" vector-effect="non-scaling-stroke" filter="${glow()}"/></g>`;
}

/** A small crayfish leaving the water, for the Moon. */
export function crayfish(x: number, y: number, s: number, color: string = C.red): string {
  const d = `M0 -14 L-3 -4 L-3 6 L0 12 L3 6 L3 -4 Z M-3 -10 L-10 -18 L-8 -24 M-10 -18 L-14 -22 M3 -10 L10 -18 L8 -24 M10 -18 L14 -22 M-3 0 L-9 2 M3 0 L9 2 M-3 4 L-8 7 M3 4 L8 7`;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${lit(color, 1.3, `<path d="${d}" vector-effect="non-scaling-stroke"/>`)}</g>`;
}

export { n, poly, rng, linear, radial, def };
