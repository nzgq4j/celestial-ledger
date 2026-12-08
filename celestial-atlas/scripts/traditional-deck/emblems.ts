// The four Traditional suit emblems:
//   Wands      living staves of rough wood with green leaves sprouting
//   Cups       gold chalices on a knopped stem
//   Swords     steel blades with gold cross-guards
//   Pentacles  gold discs engraved with a five-pointed star in a ring
import { C, ink, limb, n, poly, starShape } from './lib.ts';

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

/** A leafy wand from (x1, y1) at the foot to (x2, y2) at the tip. */
export function wand(x1: number, y1: number, x2: number, y2: number, w = 7, leaves = 3): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  let lv = '';
  for (let i = 0; i < leaves; i++) {
    const t = 0.25 + (i / Math.max(1, leaves)) * 0.7;
    const side = i % 2 ? 1 : -1;
    const bx = x1 + dx * t + nx * side * w * 0.5;
    const by = y1 + dy * t + ny * side * w * 0.5;
    const lx = bx + nx * side * w * 1.6 + (dx / len) * w * 0.8;
    const ly = by + ny * side * w * 1.6 + (dy / len) * w * 0.8;
    lv += `<path d="M${n(bx)} ${n(by)} Q${n((bx + lx) / 2 + (dx / len) * w)} ${n((by + ly) / 2 + (dy / len) * w)} ${n(lx)} ${n(ly)} Q${n((bx + lx) / 2 - (dx / len) * w * 0.4)} ${n((by + ly) / 2 - (dy / len) * w * 0.4)} ${n(bx)} ${n(by)} Z" fill="${C.green}" ${ink(1.1)}/>`;
  }
  const knot = `<circle cx="${n(x1 + dx * 0.55)}" cy="${n(y1 + dy * 0.55)}" r="${n(w * 0.22)}" fill="${C.ink}"/>`;
  return limb(`M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}`, w, C.brownPale) + `<path d="M${n(x1 + nx * w * 0.25)} ${n(y1 + ny * w * 0.25)} L${n(x2 + nx * w * 0.25)} ${n(y2 + ny * w * 0.25)}" stroke="${C.brown}" stroke-width="${n(w * 0.35)}"/>${knot}${lv}`;
}

/** A chalice centred on (x, y), its rim at y - 22s and its foot at y + 22s. */
export function cup(x: number, y: number, s = 1, fill: string = C.mustard): string {
  const bw = 14 * s;
  const top = y - 22 * s;
  const bowl = `M${n(x - bw)} ${n(top)} H${n(x + bw)} C${n(x + bw)} ${n(top + 15 * s)} ${n(x + bw * 0.5)} ${n(top + 21 * s)} ${n(x)} ${n(top + 21 * s)} C${n(x - bw * 0.5)} ${n(top + 21 * s)} ${n(x - bw)} ${n(top + 15 * s)} ${n(x - bw)} ${n(top)} Z`;
  return `<path d="${bowl}" fill="${fill}" ${ink(1.8)}/><path d="M${n(x + bw * 0.3)} ${n(top + 3 * s)} Q${n(x + bw * 0.8)} ${n(top + 10 * s)} ${n(x + bw * 0.2)} ${n(top + 17 * s)}" fill="none" stroke="${C.ink}" stroke-width="1" opacity="0.6"/><ellipse cx="${n(x)}" cy="${n(top)}" rx="${n(bw)}" ry="${n(3 * s)}" fill="${C.yellow}" ${ink(1.5)}/><rect x="${n(x - 2.4 * s)}" y="${n(top + 20 * s)}" width="${n(4.8 * s)}" height="${n(12 * s)}" fill="${fill}" ${ink(1.4)}/><ellipse cx="${n(x)}" cy="${n(top + 26 * s)}" rx="${n(4.6 * s)}" ry="${n(2.6 * s)}" fill="${fill}" ${ink(1.3)}/><path d="${poly([
    [x - 11 * s, y + 22 * s],
    [x + 11 * s, y + 22 * s],
    [x + 6 * s, y + 10 * s],
    [x - 6 * s, y + 10 * s],
  ], true)}" fill="${fill}" ${ink(1.6)}/>`;
}

/** A sword with its hilt at (x, y), pointing along `deg` (0 = straight up). */
export function sword(x: number, y: number, len = 120, deg = 0, s = 1): string {
  const bw = 4.2 * s;
  const blade = poly([
    [-bw, -8 * s],
    [-bw * 0.8, -len + 12 * s],
    [0, -len],
    [bw * 0.8, -len + 12 * s],
    [bw, -8 * s],
  ], true);
  return `<g transform="translate(${n(x)} ${n(y)})${deg ? ` rotate(${n(deg)})` : ''}"><path d="${blade}" fill="${C.greyPale}" ${ink(1.6)}/><path d="M0 ${n(-10 * s)} V${n(-len + 14 * s)}" stroke="${C.ink}" stroke-width="0.9" opacity="0.6"/><rect x="${n(-15 * s)}" y="${n(-10 * s)}" width="${n(30 * s)}" height="${n(5 * s)}" rx="${n(2 * s)}" fill="${C.mustard}" ${ink(1.4)}/><rect x="${n(-3 * s)}" y="${n(-5 * s)}" width="${n(6 * s)}" height="${n(16 * s)}" fill="${C.brown}" ${ink(1.3)}/><circle cx="0" cy="${n(14 * s)}" r="${n(4 * s)}" fill="${C.mustard}" ${ink(1.3)}/></g>`;
}

/** A pentacle disc. */
export function pentacle(x: number, y: number, r = 16): string {
  return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${C.mustard}" ${ink(1.8)}/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.78)}" fill="${C.yellow}" ${ink(1.1)}/>${starShape(x, y, r * 0.72, r * 0.28, 5, 'none', 1.3)}`;
}

/** One emblem centred on (x, y) at scale s, for pip layouts and hands. */
export function emblem(suit: Suit, x: number, y: number, s = 1, deg = 0): string {
  switch (suit) {
    case 'wands': {
      const a = (deg * Math.PI) / 180;
      const h = 40 * s;
      return wand(x - Math.sin(a) * h, y + Math.cos(a) * h, x + Math.sin(a) * h, y - Math.cos(a) * h, 6 * s, 2);
    }
    case 'cups':
      return cup(x, y, s);
    case 'swords':
      return sword(x, y + 30 * s, 72 * s, deg, s * 0.8);
    case 'pentacles':
      return pentacle(x, y, 16 * s);
  }
}
