// Santon-style figures (the painted clay figures of Provence) and animals.
// Figures face the viewer; arms reach to the hand points the scene gives.
import { C, n, pts, shadow } from './lib.ts';

export type Pose = 'stand' | 'sit' | 'kneel';
export type Hat =
  | 'none'
  | 'arles'
  | 'felt'
  | 'straw'
  | 'crown'
  | 'stars'
  | 'veil'
  | 'mitre'
  | 'hood'
  | 'laurel'
  | 'moon'
  | 'cap'
  | 'horns'
  | 'helmet';

export interface Figure {
  x: number;
  /** Ground line (feet, or the seat's floor). */
  y: number;
  /** Standing height; seated and kneeling figures are shorter. */
  h: number;
  pose?: Pose;
  /** Long skirt (f), tunic and trousers (m), or a small child. */
  kind?: 'f' | 'm' | 'child';
  skin?: string;
  hair?: string;
  dress: string;
  /** Apron (f) or waistcoat (m). */
  over?: string;
  /** Fichu: the patterned shawl over the shoulders. */
  shawl?: string;
  sash?: string;
  trousers?: string;
  hat?: Hat;
  hatColor?: string;
  left?: [number, number];
  right?: [number, number];
  wings?: string;
  cape?: string;
  skull?: boolean;
  eyesClosed?: boolean;
  beard?: string;
  /** Draw no ground shadow (riders, hanging figures). */
  float?: boolean;
}

interface Frame {
  hx: number;
  hy: number;
  r: number;
  sy: number;
  sw: number;
  hem: number;
  hw: number;
  waist: number;
}

function frame(f: Figure): Frame {
  const pose = f.pose ?? 'stand';
  const kind = f.kind ?? 'f';
  const h = f.h * (pose === 'sit' ? 0.8 : pose === 'kneel' ? 0.72 : 1) * (kind === 'child' ? 1 : 1);
  const r = f.h * (kind === 'child' ? 0.12 : 0.085);
  const hy = f.y - h + r;
  const sy = hy + r * 1.35;
  const sw = f.h * (kind === 'child' ? 0.11 : 0.13);
  const legs = kind === 'm' && pose === 'stand' ? f.h * 0.24 : kind === 'child' && pose === 'stand' ? f.h * 0.14 : 0;
  const hem = f.y - legs;
  const hw = f.h * (pose === 'sit' ? 0.26 : pose === 'kneel' ? 0.27 : kind === 'm' ? 0.17 : 0.21);
  const waist = sy + (hem - sy) * 0.36;
  return { hx: f.x, hy, r, sy, sw, hem, hw, waist };
}

/** Where a figure's shoulders and head are, for placing props. */
export function anatomy(f: Figure): { head: [number, number]; r: number; shoulders: number; waist: number; hem: number } {
  const fr = frame(f);
  return { head: [fr.hx, fr.hy], r: fr.r, shoulders: fr.sy, waist: fr.waist, hem: fr.hem };
}

export function figure(f: Figure): string {
  const fr = frame(f);
  const { hx, hy, r, sy, sw, hem, hw, waist } = fr;
  const kind = f.kind ?? 'f';
  const skin = f.skull ? C.bone : (f.skin ?? '#f3d6b8');
  const hair = f.hair ?? '#3b2a20';
  const left = f.left ?? [hx - sw - f.h * 0.04, waist + f.h * 0.06];
  const right = f.right ?? [hx + sw + f.h * 0.04, waist + f.h * 0.06];
  const arm = f.h * 0.06;
  let out = '';

  if (!f.float) out += shadow(hx, f.y, hw * 1.2);

  if (f.wings) {
    const wy = sy + r * 0.3;
    const wing = (dir: number) =>
      `<path d="M${n(hx + dir * sw * 0.4)} ${n(wy)} C${n(hx + dir * sw * 2.6)} ${n(wy - f.h * 0.32)} ${n(hx + dir * sw * 3.6)} ${n(wy - f.h * 0.1)} ${n(hx + dir * sw * 3.4)} ${n(wy + f.h * 0.06)} C${n(hx + dir * sw * 2.6)} ${n(wy + f.h * 0.02)} ${n(hx + dir * sw * 2.4)} ${n(wy + f.h * 0.2)} ${n(hx + dir * sw * 1.6)} ${n(wy + f.h * 0.3)} Z" fill="${f.wings}" stroke="${C.lavenderDeep}" stroke-width="0.8"/>${[0.35, 0.55, 0.75]
        .map(
          (t) =>
            `<path d="M${n(hx + dir * sw * 0.8)} ${n(wy + 2)} Q${n(hx + dir * sw * (1 + 2.2 * t))} ${n(wy - f.h * 0.1 * t)} ${n(hx + dir * sw * (1.4 + 2 * t))} ${n(wy + f.h * (0.22 - 0.18 * t))}" fill="none" stroke="${C.lavenderDeep}" stroke-width="0.6" opacity="0.6"/>`,
        )
        .join('')}`;
    out += wing(-1) + wing(1);
  }

  if (f.cape) {
    out += `<path d="M${n(hx - sw * 1.1)} ${n(sy)} L${n(hx - hw * 1.25)} ${n(hem + 2)} L${n(hx + hw * 1.25)} ${n(hem + 2)} L${n(hx + sw * 1.1)} ${n(sy)} Z" fill="${f.cape}"/>`;
  }

  // Hair behind the head (long hair, veils and hoods sit behind too).
  if (f.hat === 'veil') {
    out += `<path d="M${n(hx - r * 1.3)} ${n(hy - r * 0.6)} Q${n(hx)} ${n(hy - r * 1.9)} ${n(hx + r * 1.3)} ${n(hy - r * 0.6)} L${n(hx + sw * 1.4)} ${n(waist)} L${n(hx - sw * 1.4)} ${n(waist)} Z" fill="${f.hatColor ?? C.white}" opacity="0.92"/>`;
  } else if (f.hat === 'hood') {
    out += `<path d="M${n(hx - r * 1.5)} ${n(sy + r)} Q${n(hx - r * 1.7)} ${n(hy - r * 2)} ${n(hx)} ${n(hy - r * 1.6)} Q${n(hx + r * 1.7)} ${n(hy - r * 2)} ${n(hx + r * 1.5)} ${n(sy + r)} Z" fill="${f.hatColor ?? f.dress}"/>`;
  } else if (!f.skull && kind !== 'm') {
    out += `<ellipse cx="${n(hx)}" cy="${n(hy + r * 0.25)}" rx="${n(r * 1.2)}" ry="${n(r * 1.35)}" fill="${hair}"/>`;
  }

  // Legs for men and children.
  if (hem < f.y - 1) {
    const legW = f.h * 0.055;
    const tr = f.trousers ?? '#5a4a3e';
    out += `<rect x="${n(hx - sw * 0.55 - legW / 2)}" y="${n(hem - 2)}" width="${n(legW)}" height="${n(f.y - hem)}" fill="${tr}"/><rect x="${n(hx + sw * 0.55 - legW / 2)}" y="${n(hem - 2)}" width="${n(legW)}" height="${n(f.y - hem)}" fill="${tr}"/><ellipse cx="${n(hx - sw * 0.6)}" cy="${n(f.y)}" rx="${n(legW * 0.8)}" ry="${n(legW * 0.4)}" fill="#3a2a22"/><ellipse cx="${n(hx + sw * 0.6)}" cy="${n(f.y)}" rx="${n(legW * 0.8)}" ry="${n(legW * 0.4)}" fill="#3a2a22"/>`;
  }

  // Body: a bell-shaped robe from the shoulders to the hem.
  const body = `M${n(hx - sw)} ${n(sy + r * 0.1)} Q${n(hx - sw * 1.05)} ${n(waist)} ${n(hx - hw)} ${n(hem)} Q${n(hx)} ${n(hem + f.h * 0.025)} ${n(hx + hw)} ${n(hem)} Q${n(hx + sw * 1.05)} ${n(waist)} ${n(hx + sw)} ${n(sy + r * 0.1)} Q${n(hx)} ${n(sy - r * 0.25)} ${n(hx - sw)} ${n(sy + r * 0.1)} Z`;
  out += `<path d="${body}" fill="${f.dress}"/>`;
  // Folds.
  out += `<g fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="${n(f.h * 0.008)}"><path d="M${n(hx - hw * 0.45)} ${n(hem)} Q${n(hx - sw * 0.5)} ${n(waist + (hem - waist) * 0.4)} ${n(hx - sw * 0.35)} ${n(waist)}"/><path d="M${n(hx + hw * 0.45)} ${n(hem)} Q${n(hx + sw * 0.5)} ${n(waist + (hem - waist) * 0.4)} ${n(hx + sw * 0.35)} ${n(waist)}"/></g>`;

  if (f.over) {
    if (kind === 'm') {
      out += `<path d="M${n(hx - sw * 0.95)} ${n(sy + r * 0.3)} L${n(hx - sw * 0.95)} ${n(waist + (hem - waist) * 0.35)} L${n(hx - sw * 0.15)} ${n(waist + (hem - waist) * 0.35)} L${n(hx)} ${n(sy + r * 0.9)} L${n(hx + sw * 0.15)} ${n(waist + (hem - waist) * 0.35)} L${n(hx + sw * 0.95)} ${n(waist + (hem - waist) * 0.35)} L${n(hx + sw * 0.95)} ${n(sy + r * 0.3)} Z" fill="${f.over}"/>`;
    } else {
      out += `<path d="M${n(hx - sw * 0.75)} ${n(waist)} L${n(hx + sw * 0.75)} ${n(waist)} L${n(hx + hw * 0.6)} ${n(hem - f.h * 0.02)} Q${n(hx)} ${n(hem)} ${n(hx - hw * 0.6)} ${n(hem - f.h * 0.02)} Z" fill="${f.over}"/>`;
    }
  }
  if (f.sash) out += `<rect x="${n(hx - sw * 1.02)}" y="${n(waist - f.h * 0.018)}" width="${n(sw * 2.04)}" height="${n(f.h * 0.04)}" fill="${f.sash}"/>`;
  if (f.shawl) {
    out += `<path d="M${n(hx - sw * 1.08)} ${n(sy + r * 0.05)} Q${n(hx)} ${n(sy - r * 0.3)} ${n(hx + sw * 1.08)} ${n(sy + r * 0.05)} L${n(hx + sw * 0.5)} ${n(waist - f.h * 0.01)} L${n(hx)} ${n(waist + f.h * 0.03)} L${n(hx - sw * 0.5)} ${n(waist - f.h * 0.01)} Z" fill="${f.shawl}"/>`;
    // Indienne dots on the fichu.
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      out += `<circle cx="${n(hx - sw * 0.8 + sw * 1.6 * t)}" cy="${n(sy + r * 0.25 + Math.sin(t * Math.PI) * f.h * 0.03)}" r="${n(f.h * 0.008)}" fill="${C.white}" opacity="0.8"/>`;
    }
  }

  // Arms (sleeves) and hands.
  const armPath = (sx: number, [tx, ty]: [number, number], dir: number) => {
    const ex = (sx + tx) / 2 + dir * f.h * 0.05;
    const ey = (sy + ty) / 2 + f.h * 0.03;
    return `<path d="M${n(sx)} ${n(sy + r * 0.4)} Q${n(ex)} ${n(ey)} ${n(tx)} ${n(ty)}" fill="none" stroke="${f.dress}" stroke-width="${n(arm)}" stroke-linecap="round"/><path d="M${n(sx)} ${n(sy + r * 0.4)} Q${n(ex)} ${n(ey)} ${n(tx)} ${n(ty)}" fill="none" stroke="#000" stroke-opacity="0.1" stroke-width="${n(arm * 0.3)}" stroke-linecap="round"/><circle cx="${n(tx)}" cy="${n(ty)}" r="${n(f.h * 0.03)}" fill="${skin}"/>`;
  };
  out += armPath(hx - sw * 0.9, left, -1) + armPath(hx + sw * 0.9, right, 1);

  // Neck and head.
  out += `<rect x="${n(hx - r * 0.35)}" y="${n(hy + r * 0.6)}" width="${n(r * 0.7)}" height="${n(r * 0.8)}" fill="${skin}"/>`;
  out += `<circle cx="${n(hx)}" cy="${n(hy)}" r="${n(r)}" fill="${skin}"${f.skull ? ` stroke="${C.inkSoft}" stroke-width="0.8"` : ''}/>`;
  out += f.skull ? skullFace(hx, hy, r) : face(hx, hy, r, f.eyesClosed ?? false);
  if (f.beard) out += `<path d="M${n(hx - r * 0.85)} ${n(hy + r * 0.15)} Q${n(hx - r * 0.9)} ${n(hy + r * 1.9)} ${n(hx)} ${n(hy + r * 2.1)} Q${n(hx + r * 0.9)} ${n(hy + r * 1.9)} ${n(hx + r * 0.85)} ${n(hy + r * 0.15)} Q${n(hx + r * 0.5)} ${n(hy + r * 0.75)} ${n(hx)} ${n(hy + r * 0.6)} Q${n(hx - r * 0.5)} ${n(hy + r * 0.75)} ${n(hx - r * 0.85)} ${n(hy + r * 0.15)} Z" fill="${f.beard}"/>`;

  // Hair on top and headwear.
  if (!f.skull && f.hat !== 'hood' && f.hat !== 'veil') {
    out += `<path d="M${n(hx - r * 1.02)} ${n(hy - r * 0.05)} Q${n(hx - r)} ${n(hy - r * 1.25)} ${n(hx)} ${n(hy - r * 1.08)} Q${n(hx + r)} ${n(hy - r * 1.25)} ${n(hx + r * 1.02)} ${n(hy - r * 0.05)} Q${n(hx + r * 0.6)} ${n(hy - r * 0.7)} ${n(hx)} ${n(hy - r * 0.62)} Q${n(hx - r * 0.6)} ${n(hy - r * 0.7)} ${n(hx - r * 1.02)} ${n(hy - r * 0.05)} Z" fill="${hair}"/>`;
  }
  out += hat(f, hx, hy, r);
  return `<g>${out}</g>`;
}

function face(x: number, y: number, r: number, closed: boolean): string {
  const ey = y - r * 0.05;
  const sw = n(Math.max(0.6, r * 0.09));
  const eyes = closed
    ? `<path d="M${n(x - r * 0.5)} ${n(ey)} q${n(r * 0.14)} ${n(r * 0.12)} ${n(r * 0.28)} 0 M${n(x + r * 0.22)} ${n(ey)} q${n(r * 0.14)} ${n(r * 0.12)} ${n(r * 0.28)} 0" fill="none" stroke="#3a2a22" stroke-width="${sw}" stroke-linecap="round"/>`
    : `<circle cx="${n(x - r * 0.36)}" cy="${n(ey)}" r="${n(r * 0.1)}" fill="#2e2420"/><circle cx="${n(x + r * 0.36)}" cy="${n(ey)}" r="${n(r * 0.1)}" fill="#2e2420"/>`;
  return `${eyes}<circle cx="${n(x - r * 0.55)}" cy="${n(y + r * 0.3)}" r="${n(r * 0.17)}" fill="${C.rose}" opacity="0.55"/><circle cx="${n(x + r * 0.55)}" cy="${n(y + r * 0.3)}" r="${n(r * 0.17)}" fill="${C.rose}" opacity="0.55"/><path d="M${n(x - r * 0.2)} ${n(y + r * 0.42)} q${n(r * 0.2)} ${n(r * 0.16)} ${n(r * 0.4)} 0" fill="none" stroke="#9a4a3a" stroke-width="${sw}" stroke-linecap="round"/>`;
}

function skullFace(x: number, y: number, r: number): string {
  return `<ellipse cx="${n(x - r * 0.36)}" cy="${n(y - r * 0.05)}" rx="${n(r * 0.24)}" ry="${n(r * 0.28)}" fill="#3a3040"/><ellipse cx="${n(x + r * 0.36)}" cy="${n(y - r * 0.05)}" rx="${n(r * 0.24)}" ry="${n(r * 0.28)}" fill="#3a3040"/><path d="M${n(x)} ${n(y + r * 0.2)} l${n(-r * 0.1)} ${n(r * 0.22)} h${n(r * 0.2)} Z" fill="#3a3040"/><path d="M${n(x - r * 0.4)} ${n(y + r * 0.62)} h${n(r * 0.8)} M${n(x - r * 0.2)} ${n(y + r * 0.52)} v${n(r * 0.2)} M${n(x)} ${n(y + r * 0.52)} v${n(r * 0.2)} M${n(x + r * 0.2)} ${n(y + r * 0.52)} v${n(r * 0.2)}" stroke="#3a3040" stroke-width="${n(r * 0.07)}"/>`;
}

function hat(f: Figure, x: number, y: number, r: number): string {
  const c = f.hatColor;
  switch (f.hat ?? 'none') {
    case 'arles':
      // The Arlésienne's coiffe: a high bun bound with a lace ribbon.
      return `<ellipse cx="${n(x)}" cy="${n(y - r * 1.05)}" rx="${n(r * 0.62)}" ry="${n(r * 0.5)}" fill="${f.hair ?? '#3b2a20'}"/><path d="M${n(x - r * 0.75)} ${n(y - r * 0.95)} Q${n(x)} ${n(y - r * 1.45)} ${n(x + r * 0.75)} ${n(y - r * 0.95)} L${n(x + r * 0.6)} ${n(y - r * 0.72)} Q${n(x)} ${n(y - r * 1.05)} ${n(x - r * 0.6)} ${n(y - r * 0.72)} Z" fill="${c ?? C.white}"/><path d="M${n(x + r * 0.55)} ${n(y - r * 0.85)} q${n(r * 0.6)} ${n(r * 0.1)} ${n(r * 0.8)} ${n(r * 0.7)} q${n(-r * 0.3)} ${n(-r * 0.1)} ${n(-r * 0.5)} ${n(r * 0.1)}" fill="${c ?? C.white}" stroke="${C.stoneShade}" stroke-width="0.4"/>`;
    case 'felt':
      return `<ellipse cx="${n(x)}" cy="${n(y - r * 0.72)}" rx="${n(r * 1.7)}" ry="${n(r * 0.32)}" fill="${c ?? '#2f2a2a'}"/><path d="M${n(x - r * 0.8)} ${n(y - r * 0.75)} Q${n(x - r * 0.85)} ${n(y - r * 1.75)} ${n(x)} ${n(y - r * 1.7)} Q${n(x + r * 0.85)} ${n(y - r * 1.75)} ${n(x + r * 0.8)} ${n(y - r * 0.75)} Z" fill="${c ?? '#2f2a2a'}"/><rect x="${n(x - r * 0.82)}" y="${n(y - r * 1.02)}" width="${n(r * 1.64)}" height="${n(r * 0.18)}" fill="${C.terracotta}"/>`;
    case 'straw':
      return `<ellipse cx="${n(x)}" cy="${n(y - r * 0.7)}" rx="${n(r * 2)}" ry="${n(r * 0.38)}" fill="${c ?? C.wheat}" stroke="${C.ochreDeep}" stroke-width="0.6"/><path d="M${n(x - r * 0.8)} ${n(y - r * 0.72)} Q${n(x)} ${n(y - r * 1.9)} ${n(x + r * 0.8)} ${n(y - r * 0.72)} Z" fill="${c ?? C.wheat}" stroke="${C.ochreDeep}" stroke-width="0.6"/><rect x="${n(x - r * 0.82)}" y="${n(y - r * 1)}" width="${n(r * 1.64)}" height="${n(r * 0.2)}" fill="${C.blueMid}"/>`;
    case 'cap':
      return `<path d="M${n(x - r * 1.05)} ${n(y - r * 0.3)} Q${n(x - r)} ${n(y - r * 1.4)} ${n(x)} ${n(y - r * 1.25)} Q${n(x + r * 1.1)} ${n(y - r * 1.3)} ${n(x + r * 1.5)} ${n(y - r * 0.5)} Z" fill="${c ?? C.terracotta}"/>`;
    case 'crown': {
      const p: [number, number][] = [];
      const w = r * 0.95;
      const base = y - r * 0.75;
      p.push([x - w, base]);
      for (let i = 0; i <= 4; i++) {
        const px = x - w + (2 * w * i) / 4;
        p.push([px, base - r * (i % 2 ? 0.45 : 0.85)]);
      }
      p.push([x + w, base]);
      return `<polygon points="${pts(p)}" fill="${c ?? C.sun}" stroke="${C.ochreDeep}" stroke-width="0.7"/><circle cx="${n(x)}" cy="${n(base - r * 0.25)}" r="${n(r * 0.12)}" fill="${C.terracotta}"/>`;
    }
    case 'stars': {
      let s = '';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        const sx = x + Math.cos(a) * r * 1.5;
        const sy = y - r * 0.2 + Math.sin(a) * r * 1.5;
        s += `<polygon points="${pts(starPts(sx, sy, r * 0.28))}" fill="${C.sun}" stroke="${C.ochreDeep}" stroke-width="0.4"/>`;
      }
      return s;
    }
    case 'laurel': {
      let s = '';
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * 1.05 + (i / 8) * Math.PI * 0.9;
        const lx = x + Math.cos(a) * r * 1.02;
        const ly = y + Math.sin(a) * r * 1.02;
        s += `<ellipse cx="${n(lx)}" cy="${n(ly)}" rx="${n(r * 0.3)}" ry="${n(r * 0.12)}" fill="${i % 2 ? C.olive : C.sage}" transform="rotate(${n((a * 180) / Math.PI + 70)} ${n(lx)} ${n(ly)})"/>`;
      }
      return s;
    }
    case 'moon':
      return `<path d="M${n(x - r * 0.9)} ${n(y - r * 1.5)} A${n(r * 0.9)} ${n(r * 0.9)} 0 0 0 ${n(x + r * 0.9)} ${n(y - r * 1.5)} A${n(r * 1.05)} ${n(r * 1.05)} 0 0 1 ${n(x - r * 0.9)} ${n(y - r * 1.5)} Z" fill="#f6e7b4" stroke="${C.ochreDeep}" stroke-width="0.6"/><circle cx="${n(x)}" cy="${n(y - r * 1.15)}" r="${n(r * 0.28)}" fill="#f6e7b4" stroke="${C.ochreDeep}" stroke-width="0.6"/>`;
    case 'mitre':
      return `<path d="M${n(x - r * 0.85)} ${n(y - r * 0.7)} L${n(x - r * 0.6)} ${n(y - r * 2.3)} Q${n(x)} ${n(y - r * 2.9)} ${n(x + r * 0.6)} ${n(y - r * 2.3)} L${n(x + r * 0.85)} ${n(y - r * 0.7)} Z" fill="${c ?? C.white}" stroke="${C.ochreDeep}" stroke-width="0.7"/><path d="M${n(x)} ${n(y - r * 0.8)} V${n(y - r * 2.4)} M${n(x - r * 0.4)} ${n(y - r * 1.8)} H${n(x + r * 0.4)}" stroke="${C.ochre}" stroke-width="${n(r * 0.14)}"/>`;
    case 'horns':
      return `<path d="M${n(x - r * 0.6)} ${n(y - r * 0.8)} Q${n(x - r * 1.5)} ${n(y - r * 1.4)} ${n(x - r * 1.1)} ${n(y - r * 2.3)} Q${n(x - r * 0.9)} ${n(y - r * 1.4)} ${n(x - r * 0.15)} ${n(y - r * 0.95)} Z M${n(x + r * 0.6)} ${n(y - r * 0.8)} Q${n(x + r * 1.5)} ${n(y - r * 1.4)} ${n(x + r * 1.1)} ${n(y - r * 2.3)} Q${n(x + r * 0.9)} ${n(y - r * 1.4)} ${n(x + r * 0.15)} ${n(y - r * 0.95)} Z" fill="${c ?? '#e9dcc0'}" stroke="${C.inkSoft}" stroke-width="0.6"/>`;
    case 'helmet':
      return `<path d="M${n(x - r * 1.05)} ${n(y - r * 0.2)} Q${n(x - r * 1.1)} ${n(y - r * 1.35)} ${n(x)} ${n(y - r * 1.35)} Q${n(x + r * 1.1)} ${n(y - r * 1.35)} ${n(x + r * 1.05)} ${n(y - r * 0.2)} Z" fill="${c ?? '#a9aab8'}" stroke="#6a6b7a" stroke-width="0.7"/><path d="M${n(x)} ${n(y - r * 1.35)} q${n(r * 0.6)} ${n(-r * 0.9)} ${n(r * 1.4)} ${n(-r * 0.5)}" stroke="${C.terracotta}" stroke-width="${n(r * 0.3)}" fill="none" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

export function starPts(x: number, y: number, r: number, points = 5): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  return p;
}

/* ---------- Furniture ---------- */

/** A Provençal rush-seat chair (chaise à la capucine) behind a seated figure. */
export function chair(x: number, ground: number, h: number, color: string = '#8a5a34'): string {
  const w = h * 0.36;
  const top = ground - h * 0.95;
  return `<g><rect x="${n(x - w / 2)}" y="${n(top)}" width="${n(h * 0.035)}" height="${n(ground - top)}" fill="${color}"/><rect x="${n(x + w / 2 - h * 0.035)}" y="${n(top)}" width="${n(h * 0.035)}" height="${n(ground - top)}" fill="${color}"/>${[0.08, 0.2, 0.32]
    .map(
      (t) =>
        `<path d="M${n(x - w / 2)} ${n(top + h * t)} Q${n(x)} ${n(top + h * t + h * 0.04)} ${n(x + w / 2)} ${n(top + h * t)}" stroke="${color}" stroke-width="${n(h * 0.03)}" fill="none"/>`,
    )
    .join('')}<circle cx="${n(x - w / 2 + h * 0.017)}" cy="${n(top - 2)}" r="${n(h * 0.025)}" fill="${color}"/><circle cx="${n(x + w / 2 - h * 0.017)}" cy="${n(top - 2)}" r="${n(h * 0.025)}" fill="${color}"/></g>`;
}

/** A stone throne with a rounded back. */
export function throne(x: number, ground: number, h: number, color: string = C.stone, trim: string = C.ochre): string {
  const w = h * 0.62;
  const top = ground - h;
  return `<g><path d="M${n(x - w / 2)} ${n(ground)} V${n(top + w / 2)} A${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(x + w / 2)} ${n(top + w / 2)} V${n(ground)} Z" fill="${color}" stroke="${C.stoneShade}" stroke-width="1"/><path d="M${n(x - w / 2 + 5)} ${n(top + w / 2)} A${n(w / 2 - 5)} ${n(w / 2 - 5)} 0 0 1 ${n(x + w / 2 - 5)} ${n(top + w / 2)}" fill="none" stroke="${trim}" stroke-width="2"/><rect x="${n(x - w / 2 - 6)}" y="${n(ground - h * 0.38)}" width="${n(w + 12)}" height="${n(h * 0.06)}" rx="3" fill="${C.stoneShade}"/></g>`;
}

/* ---------- Animals ---------- */

/** A Camargue horse in profile facing right; (x, ground) is under its belly. */
export function horse(x: number, ground: number, s: number, coat: string = '#efeae0', mane: string = '#cfc8ba', facing = 1): string {
  const g = (body: string) => (facing === 1 ? body : `<g transform="translate(${n(2 * x)} 0) scale(-1 1)">${body}</g>`);
  const legs = [-30, -20, 20, 30]
    .map(
      (dx, i) =>
        `<path d="M${n(x + dx * s)} ${n(ground - 40 * s)} L${n(x + (dx + (i % 2 ? 2 : -2)) * s)} ${n(ground - 4 * s)}" stroke="${i % 2 ? coat : '#ddd6c8'}" stroke-width="${n(6 * s)}" stroke-linecap="round"/><rect x="${n(x + (dx - 4) * s)}" y="${n(ground - 5 * s)}" width="${n(8 * s)}" height="${n(5 * s)}" rx="${n(1.5 * s)}" fill="#3a2e28"/>`,
    )
    .join('');
  const body = `<ellipse cx="${n(x)}" cy="${n(ground - 48 * s)}" rx="${n(40 * s)}" ry="${n(17 * s)}" fill="${coat}" stroke="#bdb5a5" stroke-width="${n(0.8 * s)}"/>`;
  const neck = `<path d="M${n(x + 22 * s)} ${n(ground - 58 * s)} L${n(x + 40 * s)} ${n(ground - 92 * s)} L${n(x + 52 * s)} ${n(ground - 86 * s)} L${n(x + 40 * s)} ${n(ground - 44 * s)} Z" fill="${coat}"/>`;
  const head = `<path d="M${n(x + 38 * s)} ${n(ground - 96 * s)} Q${n(x + 46 * s)} ${n(ground - 102 * s)} ${n(x + 52 * s)} ${n(ground - 96 * s)} L${n(x + 66 * s)} ${n(ground - 76 * s)} Q${n(x + 66 * s)} ${n(ground - 70 * s)} ${n(x + 60 * s)} ${n(ground - 70 * s)} L${n(x + 46 * s)} ${n(ground - 80 * s)} Z" fill="${coat}" stroke="#bdb5a5" stroke-width="${n(0.8 * s)}"/><circle cx="${n(x + 50 * s)}" cy="${n(ground - 90 * s)}" r="${n(1.6 * s)}" fill="#2e2420"/><path d="M${n(x + 44 * s)} ${n(ground - 98 * s)} l${n(-1 * s)} ${n(-8 * s)} l${n(5 * s)} ${n(6 * s)} Z" fill="${coat}"/>`;
  const maneP = `<path d="M${n(x + 38 * s)} ${n(ground - 98 * s)} Q${n(x + 28 * s)} ${n(ground - 82 * s)} ${n(x + 22 * s)} ${n(ground - 60 * s)} L${n(x + 28 * s)} ${n(ground - 62 * s)} Q${n(x + 34 * s)} ${n(ground - 82 * s)} ${n(x + 42 * s)} ${n(ground - 94 * s)} Z" fill="${mane}"/>`;
  const tail = `<path d="M${n(x - 38 * s)} ${n(ground - 54 * s)} Q${n(x - 56 * s)} ${n(ground - 44 * s)} ${n(x - 50 * s)} ${n(ground - 14 * s)} Q${n(x - 46 * s)} ${n(ground - 36 * s)} ${n(x - 36 * s)} ${n(ground - 46 * s)} Z" fill="${mane}"/>`;
  return `<g>${shadow(x, ground, 48 * s)}${g(tail + legs + body + neck + head + maneP)}</g>`;
}

/** A saddle blanket for a rider, in the suit's colour. */
export function saddle(x: number, ground: number, s: number, color: string): string {
  return `<path d="M${n(x - 16 * s)} ${n(ground - 64 * s)} h${n(30 * s)} v${n(20 * s)} h${n(-30 * s)} Z" fill="${color}" stroke="${C.sunPale}" stroke-width="${n(1 * s)}"/>`;
}

/** A small white dog in profile facing right. */
export function dog(x: number, ground: number, s: number, coat: string = '#f5f0e6', facing = 1, howl = false): string {
  const body = `<ellipse cx="${n(x)}" cy="${n(ground - 14 * s)}" rx="${n(15 * s)}" ry="${n(7 * s)}" fill="${coat}" stroke="#a9a090" stroke-width="${n(0.6 * s)}"/>${[-10, -5, 6, 11]
    .map((dx) => `<rect x="${n(x + dx * s - 1.6 * s)}" y="${n(ground - 12 * s)}" width="${n(3.2 * s)}" height="${n(12 * s)}" rx="${n(1.4 * s)}" fill="${coat}"/>`)
    .join('')}`;
  const head = howl
    ? `<path d="M${n(x + 10 * s)} ${n(ground - 18 * s)} L${n(x + 18 * s)} ${n(ground - 34 * s)} L${n(x + 24 * s)} ${n(ground - 32 * s)} L${n(x + 20 * s)} ${n(ground - 16 * s)} Z" fill="${coat}"/><path d="M${n(x + 17 * s)} ${n(ground - 33 * s)} l${n(4 * s)} ${n(-10 * s)} l${n(4 * s)} ${n(9 * s)} Z" fill="${coat}"/><path d="M${n(x + 15 * s)} ${n(ground - 32 * s)} l${n(-3 * s)} ${n(-6 * s)} l${n(5 * s)} ${n(2 * s)} Z" fill="#a9a090"/>`
    : `<circle cx="${n(x + 16 * s)}" cy="${n(ground - 22 * s)}" r="${n(6.5 * s)}" fill="${coat}" stroke="#a9a090" stroke-width="${n(0.6 * s)}"/><path d="M${n(x + 20 * s)} ${n(ground - 22 * s)} l${n(7 * s)} ${n(2 * s)} l${n(-6 * s)} ${n(3 * s)} Z" fill="${coat}"/><circle cx="${n(x + 26.5 * s)}" cy="${n(ground - 20.5 * s)}" r="${n(1.3 * s)}" fill="#2e2420"/><circle cx="${n(x + 18 * s)}" cy="${n(ground - 24 * s)}" r="${n(1 * s)}" fill="#2e2420"/><path d="M${n(x + 12 * s)} ${n(ground - 27 * s)} q${n(-4 * s)} ${n(4 * s)} ${n(-2 * s)} ${n(10 * s)}" fill="#c9a77a" stroke="none"/>`;
  const tail = `<path d="M${n(x - 14 * s)} ${n(ground - 16 * s)} q${n(-8 * s)} ${n(-4 * s)} ${n(-6 * s)} ${n(-12 * s)}" stroke="${coat}" stroke-width="${n(3 * s)}" fill="none" stroke-linecap="round"/>`;
  const all = tail + body + head;
  return `<g>${shadow(x, ground, 16 * s)}${facing === 1 ? all : `<g transform="translate(${n(2 * x)} 0) scale(-1 1)">${all}</g>`}</g>`;
}

/** A gentle seated lion, facing the viewer. */
export function lion(x: number, ground: number, s: number): string {
  let mane = '';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const mx = x + Math.cos(a) * 22 * s;
    const my = ground - 62 * s + Math.sin(a) * 22 * s;
    mane += `<circle cx="${n(mx)}" cy="${n(my)}" r="${n(8 * s)}" fill="${i % 2 ? C.ochreDeep : '#c0802c'}"/>`;
  }
  return `<g>${shadow(x, ground, 36 * s)}<ellipse cx="${n(x)}" cy="${n(ground - 24 * s)}" rx="${n(30 * s)}" ry="${n(24 * s)}" fill="${C.ochre}"/><rect x="${n(x - 22 * s)}" y="${n(ground - 18 * s)}" width="${n(12 * s)}" height="${n(18 * s)}" rx="${n(5 * s)}" fill="#e0a95a"/><rect x="${n(x + 10 * s)}" y="${n(ground - 18 * s)}" width="${n(12 * s)}" height="${n(18 * s)}" rx="${n(5 * s)}" fill="#e0a95a"/><path d="M${n(x + 28 * s)} ${n(ground - 14 * s)} q${n(18 * s)} ${n(-4 * s)} ${n(14 * s)} ${n(-26 * s)}" stroke="${C.ochre}" stroke-width="${n(4 * s)}" fill="none" stroke-linecap="round"/><circle cx="${n(x + 42 * s)}" cy="${n(ground - 42 * s)}" r="${n(4 * s)}" fill="${C.ochreDeep}"/>${mane}<circle cx="${n(x)}" cy="${n(ground - 62 * s)}" r="${n(17 * s)}" fill="#e7b465"/><circle cx="${n(x - 6 * s)}" cy="${n(ground - 66 * s)}" r="${n(1.8 * s)}" fill="#2e2420"/><circle cx="${n(x + 6 * s)}" cy="${n(ground - 66 * s)}" r="${n(1.8 * s)}" fill="#2e2420"/><path d="M${n(x - 4 * s)} ${n(ground - 58 * s)} h${n(8 * s)} l${n(-4 * s)} ${n(4 * s)} Z" fill="#7a4a2e"/><path d="M${n(x)} ${n(ground - 54 * s)} q${n(-4 * s)} ${n(4 * s)} ${n(-7 * s)} ${n(1 * s)} M${n(x)} ${n(ground - 54 * s)} q${n(4 * s)} ${n(4 * s)} ${n(7 * s)} ${n(1 * s)}" stroke="#7a4a2e" stroke-width="${n(1 * s)}" fill="none"/></g>`;
}

/** A crayfish climbing out of the pond (The Moon). */
export function crayfish(x: number, y: number, s: number): string {
  let segs = '';
  for (let i = 0; i < 5; i++) segs += `<ellipse cx="${n(x)}" cy="${n(y + i * 5 * s)}" rx="${n((7 - i * 0.8) * s)}" ry="${n(3 * s)}" fill="${C.terracotta}" stroke="#7a3a24" stroke-width="${n(0.5 * s)}"/>`;
  return `<g><path d="M${n(x - 4 * s)} ${n(y - 4 * s)} q${n(-12 * s)} ${n(-6 * s)} ${n(-10 * s)} ${n(-18 * s)} q${n(4 * s)} ${n(4 * s)} ${n(6 * s)} ${n(2 * s)} M${n(x + 4 * s)} ${n(y - 4 * s)} q${n(12 * s)} ${n(-6 * s)} ${n(10 * s)} ${n(-18 * s)} q${n(-4 * s)} ${n(4 * s)} ${n(-6 * s)} ${n(2 * s)}" stroke="${C.terracotta}" stroke-width="${n(2.4 * s)}" fill="none" stroke-linecap="round"/><ellipse cx="${n(x)}" cy="${n(y - 4 * s)}" rx="${n(6 * s)}" ry="${n(7 * s)}" fill="${C.terracotta}"/>${segs}<path d="M${n(x)} ${n(y + 24 * s)} l${n(-6 * s)} ${n(6 * s)} h${n(12 * s)} Z" fill="${C.terracotta}"/></g>`;
}
