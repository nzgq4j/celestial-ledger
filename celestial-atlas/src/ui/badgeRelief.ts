// The relief of a metal badge: how high each point of the shield stands, and what it is made of.
// No drawing surface and no WebGL here, so the shapes can be tested on their own.
// Lengths are in the shield's own units (a 64 × 72 box, as in shieldArt.ts).

export const BOX_W = 64;
export const BOX_H = 72;
/** Half the thickness of the plate between the two rims. */
export const HALF_DEPTH = 1.7;
/** Where the icon sits, and how wide it is. */
export const ICON = { x: 32, y: 27.5, size: 27 };
const RIM = 4.4;

export type Point = [number, number];

/** SHIELD_PATH as points, evenly spaced, with its corners softly rounded like a struck medal. */
export function shieldOutline(count = 240): Point[] {
  const raw: Point[] = [];
  const line = (a: Point, b: Point) => { for (let i = 0; i < 60; i++) raw.push([a[0] + (b[0] - a[0]) * i / 60, a[1] + (b[1] - a[1]) * i / 60]); };
  const curve = (a: Point, b: Point, c: Point, d: Point) => {
    for (let i = 0; i < 90; i++) {
      const t = i / 90, u = 1 - t;
      raw.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as Point);
    }
  };
  line([32, 3], [58, 12]); line([58, 12], [58, 35]);
  curve([58, 35], [58, 51], [47, 62], [32, 69]); curve([32, 69], [17, 62], [6, 51], [6, 35]);
  line([6, 35], [6, 12]); line([6, 12], [32, 3]);
  const even = spaced(raw, count);
  // A moving average along the edge turns each corner into a short curve.
  const reach = Math.max(1, Math.round(count * 0.011));
  return even.map((_, i) => {
    let x = 0, y = 0;
    for (let k = -reach; k <= reach; k++) { const p = even[(i + k + count) % count]; x += p[0]; y += p[1]; }
    return [x / (2 * reach + 1), y / (2 * reach + 1)];
  });
}

function spaced(points: Point[], count: number): Point[] {
  const n = points.length, lengths = [0];
  for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; lengths.push(lengths[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out: Point[] = [];
  for (let i = 0, k = 0; i < count; i++) {
    const at = lengths[n] * i / count;
    while (lengths[k + 1] <= at) k++;
    const a = points[k], b = points[(k + 1) % n], t = (at - lengths[k]) / (lengths[k + 1] - lengths[k]);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

/** Distance from each set pixel to the nearest unset one (exact, in pixels; zero outside). */
export function insideDistance(mask: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e9, n = Math.max(w, h);
  const grid = new Float32Array(w * h), f = new Float64Array(n), d = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
  for (let i = 0; i < grid.length; i++) grid[i] = mask[i] ? INF : 0;
  const pass = (len: number) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s: number;
      do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = grid[y * w + x]; pass(h); for (let y = 0; y < h; y++) grid[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = grid[y * w + x]; pass(w); for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]); }
  return grid;
}

const step = 1 / 3, cols = BOX_W * 3 + 2, rows = BOX_H * 3 + 2;
let coarse: Float32Array | null = null;
function coarseDistance(): Float32Array {
  const outline = shieldOutline(), n = outline.length, grid = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * step, y = r * step;
      let near = Infinity, inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [ax, ay] = outline[j], [bx, by] = outline[i], dx = bx - ax, dy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
        near = Math.min(near, (ax + dx * t - x) ** 2 + (ay + dy * t - y) ** 2);
        if (ay > y !== by > y && x < dx * (y - ay) / dy + ax) inside = !inside;
      }
      grid[r * cols + c] = Math.sqrt(near) * (inside ? 1 : -1);
    }
  }
  return grid;
}
/** Distance in from the shield's edge at every pixel, in pixels: measured on a coarse grid, then filled in smoothly. */
export function edgeDistance(w: number, h: number): Float32Array {
  const grid = coarse ?? (coarse = coarseDistance());
  const px = w / BOX_W, out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const v = (y + 0.5) / px / step, r = Math.floor(v), fy = v - r;
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / px / step, c = Math.floor(u), fx = u - c, k = r * cols + c;
      const d = (grid[k] * (1 - fx) + grid[k + 1] * fx) * (1 - fy) + (grid[k + cols] * (1 - fx) + grid[k + cols + 1] * fx) * fy;
      out[y * w + x] = Math.max(0, d * px);
    }
  }
  return out;
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** A rounded ridge: 0 at both edges of its width, 1 along the middle. */
const ridge = (x: number) => (Math.abs(x) < 1 ? (1 - x * x) ** 0.7 : 0);

export interface Relief {
  w: number; h: number;
  /** Height above the plate, in shield units. */
  height: Float32Array;
  /** Red: bare metal. Green: the darker lower band. Blue: shade in the corners. */
  material: Uint8Array;
}

/** The front: a rounded rim, an enamel field with a fine wire above the lower band, and a raised icon. */
export function frontRelief(edge: Float32Array, icon: Uint8Array, w: number, h: number): Relief {
  const px = w / BOX_W;
  const rise = soften(insideDistance(icon, w, h), w, h);
  const height = new Float32Array(w * h), material = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, d = edge[i] / px, ux = (x + 0.5) / px, uy = (y + 0.5) / px;
      let z = 0, metal = 1, band = 0, shade = 1;
      if (d < RIM) z = 2.1 * ridge((d - RIM / 2) / (RIM / 2));
      else {
        const field = d - RIM, curve = 44.6 + 3.9 * (1 - ((ux - 32) / 23.5) ** 2), wire = uy - curve;
        // A fine inner line of metal, then enamel that domes gently toward the middle.
        const inner = ridge((field - 1.1) / 0.55);
        const across = ridge(wire / 0.62) * smooth((field - 0.6) / 1);
        const dome = 1.9 * (1 - ((ux - 32) / 24) ** 2 - ((uy - 34) / 31) ** 2);
        z = 0.15 + dome * smooth(field / 9) + 0.55 * inner + 0.75 * across;
        metal = Math.max(smooth((0.62 - Math.abs(field - 1.1)) * px / 1.4 + 0.3), across > 0.05 ? smooth((0.68 - Math.abs(wire)) * px / 1.4) : 0);
        band = smooth(wire * 2);
        shade = 0.5 + 0.5 * smooth(field / 2.4);
        const r = rise[i] / px;
        if (r > 0) { z += 0.35 * smooth(r / 0.5) + 1.5 * ridge(Math.min(0, r / 1.5 - 1)) - 0.010 * ((ux - ICON.x) ** 2 + (uy - ICON.y) ** 2) * smooth(r); metal = smooth(r * px); shade = 1; }
      }
      height[i] = z;
      material[i * 4] = Math.round(metal * 255); material[i * 4 + 1] = Math.round(band * 255); material[i * 4 + 2] = Math.round(shade * 255); material[i * 4 + 3] = 255;
    }
  }
  return { w, h, height: soften(soften(height, w, h), w, h), material };
}

/** The back: a low rim round a satin plate, with the lettering raised and polished. */
export function backRelief(edge: Float32Array, lettering: Uint8Array, w: number, h: number): Relief {
  const px = w / BOX_W;
  const height = new Float32Array(w * h), material = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const d = edge[i] / px, ink = lettering[i] / 255;
    height[i] = d < 2.6 ? 1.1 * ridge((d - 1.3) / 1.3) : 0.1 + 0.3 * ink;
    material[i * 4] = d < 2.6 ? 255 : Math.round(ink * 255); material[i * 4 + 1] = 0; material[i * 4 + 2] = d < 2.6 ? 255 : Math.round(255 * (0.7 + 0.3 * smooth((d - 2.6) / 1.5))); material[i * 4 + 3] = 255;
  }
  return { w, h, height: soften(height, w, h), material };
}

/** A three by three average, which takes the pixel steps out of the slopes. */
function soften(a: Float32Array, w: number, h: number): Float32Array {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; t[i] = (a[i - (x > 0 ? 1 : 0)] + 2 * a[i] + a[i + (x < w - 1 ? 1 : 0)]) / 4; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; o[i] = (t[i - (y > 0 ? w : 0)] + 2 * t[i] + t[i + (y < h - 1 ? w : 0)]) / 4; }
  return o;
}

/** The slope at each pixel as a direction, stored as colours. */
export function normals({ w, h, height }: Relief): Uint8Array {
  const px = w / BOX_W, out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const gx = (height[i + (x < w - 1 ? 1 : 0)] - height[i - (x > 0 ? 1 : 0)]) * px / 2;
      const gy = (height[i - (y > 0 ? w : 0)] - height[i + (y < h - 1 ? w : 0)]) * px / 2; // up is positive
      const l = Math.hypot(gx, gy, 1);
      out[i * 4] = Math.round((-gx / l * 0.5 + 0.5) * 255); out[i * 4 + 1] = Math.round((-gy / l * 0.5 + 0.5) * 255); out[i * 4 + 2] = Math.round((1 / l * 0.5 + 0.5) * 255); out[i * 4 + 3] = 255;
    }
  }
  return out;
}

/** Where a spinning badge comes to rest: the face nearest to where its speed would carry it. */
export function restingAngle(angle: number, speed: number): number {
  return Math.round((angle + speed * 0.3) / Math.PI) * Math.PI;
}
/** Whether the front is toward the viewer at this angle. */
export const frontShows = (angle: number): boolean => Math.cos(angle) >= 0;
