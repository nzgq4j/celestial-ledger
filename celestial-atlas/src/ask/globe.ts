// Draws the globe of Ask the Atlas: one canvas for the moving liquid and die, and one above it for the
// globe and its glass, which hold still.
import { FACE, TRACKING, setLettering } from './lettering';
import { FACES, REVEAL, SINK, SIZE, pose, question, type Question } from './motion';
import { COMMON, GLOBE, LIQUID, VERTEX } from './shaders';

const FONT = "'Cormorant Garamond', Georgia, serif";
/** The window's share of the globe's width, with a margin under the gold ring. */
const WINDOW = 0.69;
/** The softest picture a slow phone gets. */
const LOWEST_QUALITY = 0.62;

/** The answer in white on a clear square, for the die's face. */
function lettering(words: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = FACE;
  const g = c.getContext('2d');
  if (!g || !words) return c;
  g.font = `700 100px ${FONT}`;
  const set = setLettering(words, s => g.measureText(s).width / 100);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 ${set.size}px ${FONT}`;
  if ('letterSpacing' in g) g.letterSpacing = `${set.size * TRACKING}px`;
  for (const l of set.lines) g.fillText(l.text, FACE / 2, l.y);
  return c;
}

/** A square of repeatable noise; red and green hold neighbouring layers. */
function noise(): Uint8Array {
  const out = new Uint8Array(256 * 256 * 4);
  let s = 7;
  const v = new Uint8Array(65536).map(() => (s = (s * 1664525 + 1013904223) >>> 0) >>> 24);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const i = y * 256 + x;
    out[i * 4] = v[i]; out[i * 4 + 1] = v[((y - 17) & 255) * 256 + ((x - 37) & 255)]; out[i * 4 + 3] = 255;
  }
  return out;
}

function program(canvas: HTMLCanvasElement, fragment: string, options: WebGLContextAttributes) {
  const gl = canvas.getContext('webgl', options);
  if (!gl) throw new Error('WebGL is not available');
  const pr = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, COMMON + fragment]] as const) {
    const sh = gl.createShader(kind)!;
    gl.shaderSource(sh, source); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) ?? 'program');
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(pr, name)); return places.get(name) ?? null; };
  const texture = (slot: number, wrap: number, put: () => void) => {
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); put();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  texture(0, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise()));
  gl.uniform1i(at('noiseTex'), 0);
  return { gl, at, texture, draw() { gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}

export interface Globe {
  /**
   * Starts the swirl; `words` are on the die when it comes up, REVEAL seconds later. `ago`: seconds since
   * the question was asked, for a globe made after it.
   */
  ask(words: string, ago?: number): void;
  /** The globe with its settled answer, `size` pixels wide. */
  picture(size: number): HTMLCanvasElement;
  destroy(): void;
}

/** Draws into `host`, a round element. Throws when the device has no WebGL. `onLost`: the drawing was taken away and must be made again. */
export function createGlobe(host: HTMLElement, onLost: () => void): Globe {
  const layer = (css: string) => { const c = document.createElement('canvas'); c.style.cssText = `position:absolute;display:block;pointer-events:none;${css}`; c.setAttribute('aria-hidden', 'true'); return c; };
  const inset = `${(1 - WINDOW) * 50}%`;
  const liquid = layer(`left:${inset};top:${inset};width:${WINDOW * 100}%;height:${WINDOW * 100}%;border-radius:50%`);
  const shell = layer('inset:0;width:100%;height:100%');
  const A = program(liquid, LIQUID, { alpha: true, antialias: false });
  const B = program(shell, GLOBE, { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const put = (words: string) => {
    const { gl } = A;
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lettering(words));
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  A.texture(1, A.gl.CLAMP_TO_EDGE, () => put(''));
  A.gl.texParameteri(A.gl.TEXTURE_2D, A.gl.TEXTURE_MIN_FILTER, A.gl.LINEAR_MIPMAP_LINEAR);
  A.gl.uniform1i(A.at('words'), 1);
  A.gl.uniform3fv(A.at('dieN'), FACES.flat());
  A.gl.uniform1f(A.at('size'), SIZE);
  host.append(liquid, shell);

  let q: Question | null = null, again = false, base = 0, next: string | null = null;
  let quality = 1, slow = 0, last = 0, frame = 0;
  const density = (most: number) => Math.min(window.devicePixelRatio || 1, most);
  const fit = () => { liquid.width = liquid.height = Math.max(160, Math.min(760, Math.round(host.clientWidth * WINDOW * density(2) * quality))); };
  const dress = (width: number) => { shell.width = shell.height = width; B.gl.uniform1f(B.at('px'), 2 / width); B.draw(); };
  const resize = () => { if (!host.clientWidth) return; fit(); dress(Math.min(1800, Math.round(host.clientWidth * density(3)))); };

  const paint = (now: number, t: number, still = calm.matches) => {
    const p = pose(q, t, now, again, still), { gl, at } = A;
    gl.uniform1f(at('time'), calm.matches ? 12 : now + 12);
    gl.uniform1f(at('flow'), (base + p.flow + (calm.matches ? 0 : now * 0.035)) % (Math.PI * 200));
    gl.uniform1f(at('twist'), p.twist); gl.uniform1f(at('stir'), p.stir);
    gl.uniform1f(at('px'), 2 / liquid.width); gl.uniform3fv(at('pos'), p.pos);
    gl.uniformMatrix3fv(at('rot'), false, [0, 1, 2].flatMap(c => p.turn.map(row => row[c])));
    A.draw();
  };
  const since = (now: number) => (q ? Math.max(0, now - q.from) : 0);
  const loop = (ms: number) => {
    const now = ms / 1000, t = since(now);
    if (next !== null && t >= (again ? SINK : 0)) { put(next); next = null; } // the words change while the die is out of sight
    paint(now, t);
    // The globe shakes for a moment when it is asked.
    const k = q && !calm.matches && t < 0.75 ? (1 - t / 0.75) ** 2 * 9 : 0;
    host.style.transform = k ? `translate(${Math.sin(t * 46) * k}px,${Math.cos(t * 39) * k * 0.6}px) rotate(${Math.sin(t * 41) * k * 0.22}deg)` : '';
    // A slower phone gets a softer picture, never a slower one.
    const gap = ms - last; last = ms;
    if (gap < 200) { slow = gap > 24 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 24 && quality > LOWEST_QUALITY) { quality *= 0.8; slow = 0; fit(); } }
    frame = requestAnimationFrame(loop);
  };

  const lost = (e: Event) => { e.preventDefault(); onLost(); };
  liquid.addEventListener('webglcontextlost', lost); shell.addEventListener('webglcontextlost', lost);
  resize();
  const watcher = new ResizeObserver(resize);
  watcher.observe(host);
  frame = requestAnimationFrame(loop);

  return {
    ask(words, ago = 0) {
      const now = performance.now() / 1000, p = pose(q, since(now), now, again, calm.matches); // the next swirl carries on from this one
      base += p.flow; again = q !== null; q = question(now - ago, p.twist); next = words;
    },
    picture(size) {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d')!, edge = (1 - WINDOW) / 2 * size, now = performance.now() / 1000;
      if (next !== null) { put(next); next = null; }
      liquid.width = liquid.height = Math.round(size * WINDOW);
      paint(now, REVEAL + 20, true); // the die at rest, square to the window
      g.save(); g.beginPath(); g.arc(size / 2, size / 2, size * WINDOW / 2, 0, Math.PI * 2); g.clip();
      g.drawImage(liquid, edge, edge, size * WINDOW, size * WINDOW); g.restore();
      dress(size); g.drawImage(shell, 0, 0);
      resize(); paint(now, since(now));
      return c;
    },
    destroy() {
      cancelAnimationFrame(frame); watcher.disconnect();
      for (const [c, gl] of [[liquid, A.gl], [shell, B.gl]] as const) { c.removeEventListener('webglcontextlost', lost); gl.getExtension('WEBGL_lose_context')?.loseContext(); c.remove(); }
      host.style.transform = '';
    },
  };
}
