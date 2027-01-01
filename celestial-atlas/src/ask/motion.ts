// How the die moves, as a function of the seconds since the question was asked. The die is an
// icosahedron turned so that one face looks out of the window, point up.

/** Seconds from the question to the settled answer. */
export const REVEAL = 2.9;
/** The first part of it, in which the last answer sinks away. */
export const SINK = 0.55;
/** Edge length of the die; the window has a radius of 1. */
export const SIZE = 1.5;

type Vec = [number, number, number];
type Matrix = [Vec, Vec, Vec];

const PHI = (1 + Math.sqrt(5)) / 2;
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a: Vec) => scale(a, 1 / Math.hypot(...a));
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const corners: Vec[] = [], normals: Vec[] = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]];
for (const a of [1, -1]) for (const b of [1, -1]) corners.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]);
for (const b of [1, -1]) normals.push([1 / PHI, 0, b * PHI], [0, b * PHI, 1 / PHI], [b * PHI, 1 / PHI, 0]);
const nz = unit(normals[0]);
const top = corners.slice().sort((a, b) => dot(b, nz) - dot(a, nz))[0];
const along = dot(top, nz);
const ny = unit([top[0] - nz[0] * along, top[1] - nz[1] * along, top[2] - nz[2] * along]), nx = cross(ny, nz);
const turned = (a: Vec): Vec => [dot(a, nx), dot(a, ny), dot(a, nz)];
/** The directions of ten faces; the other ten are opposite. */
export const FACES: Vec[] = normals.map(a => turned(unit(a)));
/** The twelve corners for an edge of 1. */
export const CORNERS: Vec[] = corners.map(a => scale(turned(a), 0.5));

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };

function axis([x, y, z]: Vec, t: number): Matrix {
  const c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
}
const times = (A: Matrix, B: Matrix) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])) as Matrix;

/** One question: when it was asked, and the way the die tumbles up. */
export interface Question { from: number; axis: Vec; tumble: number; x: number; y: number; way: 1 | -1; twist: number }

export const question = (from: number, twist: number, q: () => number = Math.random): Question => ({
  from, twist, axis: unit([q() - 0.5 || 0.1, q() - 0.5, (q() - 0.5) * 0.8]), tumble: 2 + q() * 1.1,
  x: (q() - 0.5) * 0.7, y: -0.15 - q() * 0.35, way: q() < 0.5 ? -1 : 1,
});

export interface Pose { turn: Matrix; pos: Vec; stir: number; flow: number; twist: number }

/**
 * The die and the liquid `t` seconds into `q` (null: nothing asked yet) at clock time `now`.
 * `again`: an earlier answer has to sink first. `calm`: the person prefers reduced motion.
 */
export function pose(q: Question | null, t: number, now: number, again: boolean, calm: boolean): Pose {
  let depth = 3.2, tumble = 0, x = 0, y = 0, stir = 0, flow = 0, twist = 0;
  if (q) {
    const back = again ? smooth(t / SINK) : 1;
    if (back < 1) { depth = mix(0.02, 2.6, back * back); tumble = back * 0.9; stir = back; }
    else {
      const u = clamp((t - SINK) / (REVEAL - SINK)), e = 1 - (1 - u) ** 2.6, late = Math.max(0, t - SINK);
      const ring = Math.exp(-late * 1.25);
      depth = mix(2.5, 0.015, calm ? 1 : e) + (calm ? 0 : 0.05 * Math.exp(-late * 1.1) * Math.sin(late * 5) ** 2);
      tumble = calm ? 0 : q.tumble * (1 - smooth(u * 1.12)) + 0.3 * ring * Math.sin(late * 4.3);
      x = calm ? 0 : q.x * (1 - e) + 0.05 * ring * Math.sin(late * 3.1);
      y = calm ? 0 : q.y * (1 - e);
      stir = Math.exp(-late * 1.5);
    }
    flow = q.way * 3.2 * (1 - Math.exp(-t * 1.15)); // the swirl starts hard and dies away
    twist = q.twist * Math.exp(-t * 0.5) + q.way * 2.1 * (1 - Math.exp(-t * 2)) * Math.exp(-t * 0.3);
  }
  const bob = calm || !q ? 0 : clamp((t - SINK) / REVEAL);
  const sway = times(axis([1, 0, 0], bob * 0.03 * Math.sin(now * 0.9)),
    times(axis([0, 1, 0], bob * 0.034 * Math.sin(now * 0.7 + 1)), axis([0, 0, 1], bob * 0.022 * Math.sin(now * 0.5))));
  const turn = times(sway, axis(q?.axis ?? [0, 1, 0], tumble));
  const reach = Math.max(...CORNERS.map(c => dot(turn[2], c))) * SIZE; // the nearest corner never passes through the glass
  return {
    turn, stir: calm ? 0 : stir, flow: calm ? 0 : flow, twist: calm ? 0 : twist,
    pos: [x + bob * 0.01 * Math.sin(now * 0.6), y + bob * 0.012 * Math.sin(now * 0.8), -(depth + reach)],
  };
}
