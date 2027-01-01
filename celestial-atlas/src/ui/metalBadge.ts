// Draws a badge as a solid metal medal with WebGL: real thickness, a raised rim and icon, coloured
// enamel, and studio light that slides over it as it turns. Written for this app, with no library.
// Everything here returns null where WebGL 2 is missing, and the flat shield is shown instead.
import { BOX_H, BOX_W, HALF_DEPTH, ICON, backRelief, edgeDistance, frontRelief, normals, shieldOutline, type Relief } from './badgeRelief';
import type { ShieldColor } from './shieldArt';
import { tintIcon } from './shareCard';

export interface MetalBadge {
  icon: string;
  color: ShieldColor;
  earned: boolean;
  /** Lines engraved on the back, from the top. */
  back?: string[];
}

const VERTEX = `#version 300 es
in vec3 pos; in vec2 uv; in vec3 nrm;
uniform mat3 turn; uniform vec2 scale;
out vec2 vUv; out vec3 vN; out vec3 vP;
const float FAR = 230.0;
void main() {
  vec3 p = turn * pos;
  vUv = uv; vN = nrm; vP = p;
  gl_Position = vec4(p.xy * scale, -p.z / 60.0, 1.0 - p.z / FAR);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vN; in vec3 vP;
uniform mat3 turn; uniform sampler2D bump; uniform sampler2D stuff;
uniform vec3 metal; uniform vec3 top; uniform vec3 foot; uniform vec3 low;
uniform int side; uniform float dull;
out vec4 color;
const float FAR = 230.0;
float lamp(float a, float at, float half_, float soft) {
  float d = abs(atan(sin(a - at), cos(a - at)));
  return 1.0 - smoothstep(half_ - soft, half_ + soft, d);
}
// The room the metal reflects: a dark studio with tall soft lights around it and a pale ceiling.
float room(vec3 r, float rough) {
  float a = atan(r.x, r.z), s = mix(0.07, 0.42, rough);
  float tall = smoothstep(-0.95, -0.1, r.y);
  float e = mix(0.14, 0.52, smoothstep(-0.55, 0.6, r.y));
  e += 1.15 * tall * lamp(a, -0.62, 0.36, s);
  e += 0.55 * tall * lamp(a, 0.50, 0.15, s);
  e += 0.85 * tall * lamp(a, 1.75, 0.30, s);
  e += 0.60 * tall * lamp(a, 3.05, 0.40, s);
  e += 0.70 * smoothstep(0.45, 0.95, r.y);
  return mix(e, 0.5, rough * 0.25);
}
float grain(float y) { return fract(sin(floor(y) * 91.7) * 4375.5); }
void main() {
  vec3 n, m = vec3(1.0, 0.0, 1.0);
  float rough = 0.12;
  if (side == 2) n = vN;
  else {
    // the back is read from behind, so its picture runs the other way
    vec2 at = side == 1 ? vec2(1.0 - vUv.x, vUv.y) : vUv;
    vec3 t = texture(bump, at).xyz * 2.0 - 1.0;
    m = texture(stuff, at).rgb;
    n = side == 0 ? t : vec3(-t.x, t.y, -t.z);
  }
  n = normalize(turn * n);
  vec3 eye = normalize(vec3(0.0, 0.0, FAR) - vP);
  float facing = max(dot(n, eye), 0.0);
  float glint = pow(1.0 - facing, 4.0);
  vec3 c;
  if (side == 1) {
    // satin plate with fine brushing; raised lettering is polished
    float g = mix(grain(vUv.y * 420.0), grain(vUv.y * 97.0), 0.4) - 0.5;
    vec3 b = normalize(n + vec3(0.0, g * 0.05, 0.0));
    float plate = room(reflect(-eye, b), 0.85) * (0.80 + g * 0.05);
    float shine = room(reflect(-eye, normalize(n + turn * vec3(0.0, 0.35, 0.0))), 0.3) * 1.25 + 0.45;
    c = metal * mix(plate, shine, m.r) * m.b;
  } else {
    float e = room(reflect(-eye, n), rough);
    vec3 gold = metal * e * 1.12 + vec3(1.0, 0.96, 0.86) * pow(max(e - 0.95, 0.0), 2.0) * 0.9;
    gold *= mix(0.62, 1.0, m.b);
    // enamel over metal: its own colour lit softly, with a clear polished coat
    vec3 pigment = mix(mix(top, foot, smoothstep(0.1, 0.72, vUv.y)), low, m.g);
    float soft = room(reflect(-eye, normalize(n + vec3(0.0, 0.25, 0.0))), 0.9);
    vec3 enamel = pigment * (0.30 + 1.15 * soft) + vec3(1.0) * max(e - 0.35, 0.0) * (0.06 + 0.4 * glint);
    c = mix(enamel * m.b, gold, m.r);
  }
  c *= mix(1.0, 0.72, dull);
  c = c / (1.0 + max(c - 0.85, 0.0) * 0.55);
  color = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const linear = (hex: string): [number, number, number] =>
  [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as [number, number, number];

/** Enamel in each shield colour: top, foot and lower band. Gold would vanish beside gold metal, so it is a deep bronze. */
const ENAMEL: Record<ShieldColor, [string, string, string]> = {
  gold: ['#7a4a12', '#3d2108', '#221104'],
  violet: ['#8a5cf0', '#3c1c94', '#200c58'],
  teal: ['#1fb8ab', '#07615e', '#043a3a'],
  rose: ['#ea5b78', '#8c1838', '#520a20'],
  blue: ['#3f8cf2', '#123c94', '#0a2158'],
  green: ['#45b95c', '#11622c', '#083a19'],
};
const GOLD = linear('#f6cd72'), STEEL = linear('#7f88a3');
const LOCKED: [string, string, string] = ['#3d4560', '#242b42', '#171c2f'];

interface Mesh { data: Float32Array; face: number; wall: number }
let mesh: Mesh | null = null;
/** The plate: two faces built in rings from the middle to the edge, and the wall between them. */
function buildMesh(): Mesh {
  if (mesh) return mesh;
  const edge = shieldOutline(240), cx = 32, cy = 34, out: number[] = [];
  // pos (centred, y up), uv, normal
  const put = (x: number, y: number, z: number, nx = 0, ny = 0, nz = 0) => out.push(x - 32, 36 - y, z, x / BOX_W, y / BOX_H, nx, ny, nz);
  // Rings crowd toward the edge, where the rounded rim needs them. The rim's height is set here so
  // that the medal has a true profile from the side; finer relief is in the slopes.
  const rings = [0, 0.3, 0.55, 0.72, 0.8, 0.84, 0.87, 0.9, 0.925, 0.95, 0.968, 0.982, 0.992, 1];
  const rise = (r: number) => { const d = (1 - r) * 27, x = (d - 2.2) / 2.2; return Math.abs(x) < 1 ? 2.1 * Math.sqrt(1 - x * x) : d > 2.2 ? 0.15 + Math.min(1.2, (d - 4.4) / 8) : 0; };
  const faces = (at: (r: number) => number) => {
    for (let k = 1; k < rings.length; k++) {
      const a = rings[k - 1], b = rings[k];
      for (let i = 0; i < edge.length; i++) {
        const p = edge[i], q = edge[(i + 1) % edge.length];
        const v = (e: number[], r: number) => put(cx + (e[0] - cx) * r, cy + (e[1] - cy) * r, at(r));
        v(p, a); v(p, b); v(q, b); v(p, a); v(q, b); v(q, a);
      }
    }
  };
  faces(r => HALF_DEPTH + rise(r));
  const face = out.length / 8;
  faces(r => -HALF_DEPTH - Math.min(1.1, rise(r)));
  const start = out.length / 8, n = edge.length;
  const dir = (i: number) => { const a = edge[(i + n - 1) % n], b = edge[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = edge[i], q = edge[j], u = dir(i), v = dir(j), t = HALF_DEPTH;
    put(p[0], p[1], t, u[0], u[1]); put(p[0], p[1], -t, u[0], u[1]); put(q[0], q[1], -t, v[0], v[1]);
    put(p[0], p[1], t, u[0], u[1]); put(q[0], q[1], -t, v[0], v[1]); put(q[0], q[1], t, v[0], v[1]);
  }
  mesh = { data: new Float32Array(out), face, wall: out.length / 8 - start };
  return mesh;
}

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img); img.onerror = () => reject(new Error('image failed to load')); img.src = src;
});
function alphaOf(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Uint8Array {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('canvas unavailable');
  draw(c);
  const d = c.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
}

const edges = new Map<number, Float32Array>();
function edgeOf(px: number): Float32Array {
  const d = edges.get(px) ?? edgeDistance(BOX_W * px, BOX_H * px);
  edges.set(px, d);
  return d;
}

async function front(b: MetalBadge, px: number): Promise<Relief> {
  const img = await loadImage(tintIcon(b.icon, '#fff')), w = BOX_W * px, h = BOX_H * px, s = ICON.size;
  const icon = alphaOf(w, h, c => c.drawImage(img, (ICON.x - s / 2) * px, (ICON.y - s / 2) * px, s * px, s * px));
  return frontRelief(edgeOf(px), icon.map(a => (a > 127 ? 1 : 0)), w, h);
}

async function back(lines: string[], px: number): Promise<Relief> {
  const w = BOX_W * px, h = BOX_H * px, font = (size: number) => `700 ${size * px}px 'Work Sans', system-ui, sans-serif`;
  try { await document.fonts.load(font(4), lines.join('')); } catch { /* the system font is used */ }
  const ink = alphaOf(w, h, c => {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((text, i) => {
      let size = 4.3;
      const fit = () => { c.font = font(size); c.letterSpacing = `${0.28 * px}px`; return c.measureText(text.toUpperCase()).width <= 42 * px; };
      while (!fit() && size > 2) size -= 0.1;
      c.fillText(text.toUpperCase(), (32 + 0.14) * px, (30 + (i - (lines.length - 1) / 2) * 6.2) * px, 42 * px);
    });
    // the Atlas star, as on the app's mark
    const star = (x: number, y: number, r: number) => {
      c.beginPath(); c.moveTo(x, y - r);
      for (const [dx, dy] of [[r, 0], [0, r], [-r, 0], [0, -r]]) c.quadraticCurveTo(x, y, x + dx, y + dy);
      c.fill();
    };
    star(32 * px, (lines.length ? 50 : 34) * px, (lines.length ? 4.4 : 10) * px);
  });
  return backRelief(edgeOf(px), ink, w, h);
}

export class BadgeScene {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private at: (name: string) => WebGLUniformLocation | null;
  private maps: WebGLTexture[] = [];
  private badge: MetalBadge | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('WebGL 2 is not available');
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader failed');
      gl.attachShader(program, s);
    }
    ['pos', 'uv', 'nrm'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'program failed');
    gl.useProgram(program);
    this.program = program;
    this.at = name => gl.getUniformLocation(this.program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, buildMesh().data, gl.STATIC_DRAW);
    [[3, 0], [2, 12], [3, 20]].forEach(([size, offset], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, offset); });
    gl.enable(gl.DEPTH_TEST);
  }

  private upload(px: Uint8Array, w: number, h: number): WebGLTexture {
    const gl = this.gl, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /** Strike the badge: `px` is the detail in pixels per shield unit. */
  async strike(badge: MetalBadge, px: number): Promise<void> {
    const sides = [await front(badge, px), ...(badge.back ? [await back(badge.back, px)] : [])];
    this.maps.forEach(t => this.gl.deleteTexture(t));
    this.maps = sides.flatMap(r => [this.upload(normals(r), r.w, r.h), this.upload(r.material, r.w, r.h)]);
    this.badge = badge;
  }

  /** Draw it turned by `angle` (radians, 0 is the front) and tipped by `tilt`. `fill` is how much of the canvas height it takes. */
  draw(angle: number, tilt = 0, fill = 0.9): void {
    const gl = this.gl, { face, wall } = buildMesh(), b = this.badge;
    if (!b || gl.isContextLost()) return;
    const W = this.canvas.width, H = this.canvas.height;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const c = Math.cos(angle), s = Math.sin(angle), k = Math.cos(tilt), m = Math.sin(tilt);
    gl.uniformMatrix3fv(this.at('turn'), false, [c, m * s, -k * s, 0, k, m, s, -m * c, k * c]);
    const y = 2 * fill / BOX_H;
    gl.uniform2f(this.at('scale'), y * H / W, y);
    const [top, foot, low] = b.earned ? ENAMEL[b.color] : LOCKED;
    gl.uniform3fv(this.at('metal'), b.earned ? GOLD : STEEL);
    gl.uniform3fv(this.at('top'), linear(top)); gl.uniform3fv(this.at('foot'), linear(foot)); gl.uniform3fv(this.at('low'), linear(low));
    gl.uniform1f(this.at('dull'), b.earned ? 0 : 1);
    gl.uniform1i(this.at('bump'), 0); gl.uniform1i(this.at('stuff'), 1);
    const part = (side: number, first: number, count: number) => {
      const t = this.maps.length > 2 && side === 1 ? 2 : 0;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.maps[t]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.maps[t + 1]);
      gl.uniform1i(this.at('side'), side);
      gl.drawArrays(gl.TRIANGLES, first, count);
    };
    part(0, 0, face); part(1, face, face); part(2, face * 2, wall);
  }

  /** Give the drawing surface back to the browser, which allows only a few at once. */
  dispose(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

/** How a still badge is turned: a little to one side, so its depth shows. */
const STILL = { angle: -0.26, tilt: 0.1 };
const stills = new Map<string, Promise<HTMLCanvasElement | null>>();
let studio: BadgeScene | null | undefined;
let queue: Promise<unknown> = Promise.resolve();

/** A picture of the badge at rest, drawn once and kept. All stills share one drawing surface. */
export function badgeStill(badge: MetalBadge, height = 216): Promise<HTMLCanvasElement | null> {
  const key = `${badge.icon}|${badge.color}|${badge.earned}|${height}`;
  const known = stills.get(key);
  if (known) return known;
  const made = queue.then(async () => {
    // One at a time, letting the page draw and scroll in between.
    await new Promise(r => setTimeout(r, 0));
    try {
      if (studio === undefined) studio = new BadgeScene(document.createElement('canvas'));
      if (!studio) return null;
      const w = Math.round(height * BOX_W / BOX_H);
      // drawn at twice the size, then brought down for clean edges
      if (studio.canvas.width !== w * 2 || studio.canvas.height !== height * 2) { studio.canvas.width = w * 2; studio.canvas.height = height * 2; }
      await studio.strike({ ...badge, back: undefined }, height > 300 ? 12 : 6);
      studio.draw(STILL.angle, STILL.tilt);
      const out = document.createElement('canvas'); out.width = w; out.height = height;
      const c = out.getContext('2d');
      if (!c) return null;
      c.imageSmoothingQuality = 'high'; c.drawImage(studio.canvas, 0, 0, w, height);
      // A lost surface draws nothing: keep the flat shield and start afresh next time.
      if (!c.getImageData(w >> 1, height >> 1, 1, 1).data[3]) { studio = undefined; stills.delete(key); return null; }
      return out;
    } catch { if (studio === undefined) studio = null; return null; }
  });
  queue = made;
  stills.set(key, made);
  return made;
}
