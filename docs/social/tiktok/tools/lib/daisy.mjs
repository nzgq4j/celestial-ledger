// Shared parts of Daisy's daily chart briefs. Daisy (an invented character) speaks in black and white; the
// charts are drawn in gold on purple, and every position, time and aspect comes from sky.json, made with
// the app's own engine by sky-daily-brief.ts.
// Post folder: daisy.mp4 (the talking picture), voiceover.mp3, music.mp3, timing.json, sky.json.
// A brief passes film(), which runs inside the page and can use every helper in page() below. It returns
// CUT (scene starts), scene(t), cover [day line], smile (the second of footage used on the cover), and
// optionally halo(), drawn around her on the cover.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import {
  FONTS,
  FPS,
  POSTS,
  build,
  readTiming,
  soundTrack,
} from "./card-video.mjs";

const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
const face = (family, file, more = "") =>
  `@font-face{font-family:${family};${more}src:url(data:font/woff2;base64,${fs.readFileSync(req.resolve(`@fontsource/${file}`)).toString("base64")}) format('woff2');}`;
export const CSS =
  FONTS +
  face(
    "Sym",
    "noto-sans-symbols/files/noto-sans-symbols-symbols-800-normal.woff2",
  ) +
  face(
    "Cor",
    "cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
    "font-weight:700;",
  ) +
  face(
    "Cor",
    "cormorant-garamond/files/cormorant-garamond-latin-700-italic.woff2",
    "font-weight:700;font-style:italic;",
  );

// data: further constants for the page, by name. color: keep her footage in color.
// theme: scene colors in place of the purple ones (C in page()).
// track: picture files to use in place of daisy.mp4, one per frame (how-to.mjs).
export async function daisyVideo({
  post,
  film,
  sound,
  data: more = {},
  color = false,
  theme = {},
  track,
}) {
  const DIR = path.join(POSTS, post);
  const timing = readTiming(DIR);
  const { cue: Q, total: TOTAL } = timing;
  // Daisy's frames, served to the page one at a time.
  const frames = fs.mkdtempSync(path.join(os.tmpdir(), "daisy-"));
  if (!track)
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-i", path.join(DIR, "daisy.mp4")],
      ...["-vf", color ? `fps=${FPS}` : `fps=${FPS},format=gray`, "-q:v", "2"],
      path.join(frames, "%05d.jpg"),
    ]);
  const COUNT = track ? track.length : fs.readdirSync(frames).length;
  const server = http
    .createServer((q, r) => {
      const n = Number(q.url.slice(1));
      r.setHeader("access-control-allow-origin", "*");
      r.setHeader("content-type", "image/jpeg");
      r.end(
        fs.readFileSync(
          track
            ? track[n]
            : path.join(frames, `${String(n + 1).padStart(5, "0")}.jpg`),
        ),
      );
    })
    .listen(0, "127.0.0.1");
  await new Promise((ok) => server.on("listening", ok));

  const data = {
    ...more,
    THEME: theme,
    SKY: fs.existsSync(path.join(DIR, "sky.json"))
      ? JSON.parse(fs.readFileSync(path.join(DIR, "sky.json"), "utf8"))
      : { bodies: [], events: [] },
    Q,
    COUNT,
    FPS,
    BASE: `http://127.0.0.1:${server.address().port}`,
  };
  const html = `<!doctype html><html><head><style>${CSS}
html,body{margin:0;background:#000}canvas{display:block}#f{position:absolute;left:0;top:0;opacity:0}</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<div id="f"><span style="font:700 20px 'Work Sans'">a</span><span style="font:900 20px 'Work Sans'">a</span><span style="font:700 20px Cor">a</span><span style="font:italic 700 20px Cor">a</span><span style="font:20px Sym">\u2648\u2609</span></div>
<script>${Object.entries(data)
    .map(([k, v]) => `const ${k}=${JSON.stringify(v)};`)
    .join(
      "",
    )}(${String(page).replace("__FILM__", () => `(${film})()`)})()</script></body></html>`;
  const fx = soundTrack(TOTAL);
  sound(fx, Q);
  try {
    await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 21 });
  } finally {
    server.close();
    fs.rmSync(frames, { recursive: true });
  }
}

/* global SKY, Q, COUNT, FPS, BASE, THEME, __FILM__ */
export function page() {
  const g = document.getElementById("c").getContext("2d");
  const TAU = Math.PI * 2;
  // The scene colors: purple, unless a video passes its own (theme).
  const C = {
    ink: "11,6,20",
    back: ["#43206b", "#1d0d38"],
    warm: ["#c9722e", "#6d2540", "#160820"],
    tint: "#6a35c9",
    moon: "#a9a3c9",
    glyph: "#1a0b2c",
    accent: "#5b2a86",
    ground: ["#7a2f55", "#4b1d4a"],
    night: "4,2,12",
    disc: "#0a0514",
    coin: "26,11,44",
    ...THEME,
  };
  const INK = `rgb(${C.ink})`,
    GOLD = "#e9c46a",
    PALE = "#fff3d6",
    IVORY = "#fffaf0";
  const cl = (x) => Math.min(1, Math.max(0, x));
  const p = (t, s, d) => cl((t - s) / d);
  const mix = (a, b, k) => a + (b - a) * k;
  const ease = (x) => x * x * (3 - 2 * x);
  const out = (x) => 1 - (1 - x) ** 3;
  const RN = (n) => {
    const x = Math.sin(n * 127.1 + 3.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const layer = () => {
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1920;
    return c.getContext("2d");
  };
  const L = layer();

  // ---- the sky
  const N = SKY.bodies.map((b) => b.key);
  const at = (h) => {
    const i = Math.min(23, Math.floor(h));
    return SKY.byHour[i].map((v, k) => {
      const d = ((SKY.byHour[i + 1][k] - v + 540) % 360) - 180;
      return v + d * (h - i);
    });
  };
  const event = (what) => SKY.events.find((e) => e.what === what);
  const clock = (h) => {
    const m = Math.floor(h * 60 + 1e-6) % 1440;
    return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}`;
  };
  const GLYPH = {
    sun: "\u2609",
    moon: "\u263D",
    mercury: "\u263F",
    venus: "\u2640",
    mars: "\u2642",
    jupiter: "\u2643",
    saturn: "\u2644",
    uranus: "\u2645",
    neptune: "\u2646",
    pluto: "\u2647",
  };
  const TINT = {
    sun: ["#fff0b0", "#d98b1f"],
    moon: ["#ffffff", C.moon],
    mercury: ["#e8e4f5", "#7e6fb0"],
    venus: ["#ffd3de", "#b83d6b"],
    mars: ["#ffb199", "#a62c22"],
    jupiter: ["#ffe0b5", "#b5642c"],
    saturn: ["#efe0b0", "#8b6d2e"],
    uranus: ["#c9f2ee", "#2f8590"],
    neptune: ["#bcd0ff", "#3546a8"],
    pluto: ["#e6cfc4", "#7a4a3c"],
  };

  // ---- drawing
  function back(t, warm = 0) {
    const l = g.createRadialGradient(540, 760, 60, 540, 860, 1250);
    l.addColorStop(0, C.back[0]);
    l.addColorStop(0.55, C.back[1]);
    l.addColorStop(1, INK);
    g.fillStyle = l;
    g.fillRect(0, 0, 1080, 1920);
    if (warm > 0) {
      const w = g.createRadialGradient(540, 700, 40, 540, 800, 1250);
      w.addColorStop(0, C.warm[0]);
      w.addColorStop(0.5, C.warm[1]);
      w.addColorStop(1, C.warm[2]);
      g.globalAlpha = warm;
      g.fillStyle = w;
      g.fillRect(0, 0, 1080, 1920);
      g.globalAlpha = 1;
    }
    g.fillStyle = PALE;
    for (let s = 0; s < 110; s++) {
      g.globalAlpha = 0.12 + 0.5 * Math.abs(Math.sin(t * (0.5 + RN(s)) + s));
      g.beginPath();
      g.arc(
        RN(s + 5) * 1080,
        (RN(s + 90) * 1920 + t * 6 * RN(s + 3)) % 1920,
        1 + RN(s + 50) * 2.2,
        0,
        TAU,
      );
      g.fill();
    }
    g.globalAlpha = 1;
  }
  function text(
    s,
    x,
    y,
    size,
    {
      fill = IVORY,
      o = 1,
      font = "700 {}px Cor",
      sp = 0,
      max = 960,
      shadow = 1,
      align = "center",
    } = {},
  ) {
    if (o <= 0) return;
    g.save();
    g.globalAlpha *= o;
    g.letterSpacing = `${sp}px`;
    g.font = font.replace("{}", size);
    const w = g.measureText(s).width;
    if (w > max) g.font = font.replace("{}", (size * max) / w);
    g.textAlign = align;
    g.textBaseline = "alphabetic";
    g.fillStyle = fill;
    if (shadow) {
      g.shadowColor = "rgba(8,3,16,.95)";
      g.shadowBlur = 34;
      g.fillText(s, x + sp / 2, y);
      g.shadowBlur = 12;
    }
    g.fillText(s, x + sp / 2, y);
    g.restore();
  }
  const label = (s, x, y, size, more = {}) =>
    text(s, x, y, size, {
      font: "700 {}px 'Work Sans'",
      sp: size * 0.16,
      fill: GOLD,
      ...more,
    });
  const ital = (s, x, y, size, more = {}) =>
    text(s, x, y, size, { font: "italic 700 {}px Cor", ...more });
  // rises and fades in
  const inn = (t, s, d = 0.28) => ({ o: p(t, s, d) });
  const lift = (t, s, d = 0.4) => 26 * (1 - out(p(t, s, d)));

  function planet(n, x, y, r, { o = 1, glow = 0 } = {}) {
    if (o <= 0) return;
    const [a, b] = TINT[n];
    g.save();
    g.globalAlpha *= o;
    if (glow) {
      const h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6);
      h.addColorStop(0, `rgba(255,220,140,${0.7 * glow})`);
      h.addColorStop(1, "rgba(255,220,140,0)");
      g.fillStyle = h;
      g.beginPath();
      g.arc(x, y, r * 2.6, 0, TAU);
      g.fill();
    }
    const l = g.createRadialGradient(
      x - r * 0.4,
      y - r * 0.45,
      r * 0.05,
      x,
      y,
      r * 1.1,
    );
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.strokeStyle = PALE;
    g.lineWidth = Math.max(2, r * 0.06);
    g.stroke();
    g.fillStyle = C.glyph;
    g.font = `${r * 1.35}px Sym`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(`${GLYPH[n]}\uFE0E`, x, y + r * 0.06);
    g.restore();
  }
  // Longitudes run counterclockwise; "top" is the longitude at twelve o'clock.
  const ang = (lon, top) => ((-90 - (lon - top)) * Math.PI) / 180;
  const pt = (lon, top, cx, cy, r) => [
    cx + Math.cos(ang(lon, top)) * r,
    cy + Math.sin(ang(lon, top)) * r,
  ];
  function arc(cx, cy, r, w, c, o = 1) {
    g.globalAlpha = o;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    g.globalAlpha = 1;
  }
  function line(a, b, w, c, o = 1) {
    if (o <= 0) return;
    g.save();
    g.globalAlpha *= o;
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
    g.restore();
  }
  // The zodiac band with degree marks. lit: sign index → brightness.
  function band(cx, cy, R, top, { inner = 0.84, lit = {} } = {}) {
    g.save();
    for (let i = 0; i < 12; i++) {
      const a = ang(i * 30, top),
        b = ang(i * 30 + 30, top);
      g.beginPath();
      g.arc(cx, cy, R, a, b, true);
      g.arc(cx, cy, R * inner, b, a);
      g.closePath();
      g.fillStyle = i % 2 ? "rgba(233,196,106,.07)" : "rgba(233,196,106,.15)";
      g.fill();
      if (lit[i]) {
        g.globalAlpha = lit[i];
        g.fillStyle = "rgba(233,196,106,.5)";
        g.fill();
        g.globalAlpha = 1;
      }
      line(
        pt(i * 30, top, cx, cy, R * inner),
        pt(i * 30, top, cx, cy, R),
        3,
        GOLD,
        0.9,
      );
      const m = pt(i * 30 + 15, top, cx, cy, (R * (1 + inner)) / 2);
      g.save();
      g.translate(...m);
      g.rotate(ang(i * 30 + 15, top) + Math.PI / 2);
      g.font = `${R * (1 - inner) * 0.62}px Sym`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = lit[i] > 0.4 ? IVORY : GOLD;
      g.fillText(`${String.fromCharCode(0x2648 + i)}\uFE0E`, 0, 0);
      g.restore();
    }
    g.strokeStyle = GOLD;
    g.lineWidth = Math.max(1.5, R * 0.0016);
    g.globalAlpha = 0.75;
    g.beginPath();
    for (let d = 0; d < 360; d++) {
      const k = d % 10 ? (d % 5 ? 0.012 : 0.02) : 0.03;
      g.moveTo(...pt(d, top, cx, cy, R * inner));
      g.lineTo(...pt(d, top, cx, cy, R * (inner - k)));
    }
    g.stroke();
    g.globalAlpha = 1;
    arc(cx, cy, R, 5, GOLD);
    arc(cx, cy, R * 1.018, 1.5, GOLD, 0.7);
    arc(cx, cy, R * inner, 3, GOLD);
    g.restore();
  }
  // Longitudes nudged apart so that planet discs do not overlap.
  function spread(lons, gap) {
    const o = lons.map((v, i) => ({ i, s: v })).sort((a, b) => a.s - b.s);
    for (let q = 0; q < 80; q++)
      for (let k = 0; k < o.length; k++) {
        const a = o[k],
          b = o[(k + 1) % o.length],
          d = b.s - a.s + (k === o.length - 1 ? 360 : 0);
        if (d < gap) {
          a.s -= (gap - d) / 2;
          b.s += (gap - d) / 2;
        }
      }
    const r = [];
    o.forEach((e) => (r[e.i] = e.s));
    return r;
  }
  function wheel(
    lons,
    cx,
    cy,
    R,
    top,
    { track = 0.68, size = 0.07, dim = () => 1, show = 1, lit } = {},
  ) {
    band(cx, cy, R, top, { lit });
    const s = spread(lons, 14);
    N.forEach((n, i) => {
      const o = dim(n) * p(show * 1.6, i * 0.06, 0.2);
      const [x, y] = pt(s[i], top, cx, cy, R * track);
      line(
        pt(lons[i], top, cx, cy, R * 0.82),
        pt(s[i], top, cx, cy, R * (track + size)),
        2,
        PALE,
        o * 0.7,
      );
      planet(n, x, y, R * size, { o });
    });
  }

  // ---- Daisy: her square frame, faded into the scene
  let img = null;
  function daisy(
    x,
    y,
    size,
    { top = 0, bottom = 0, warm = 0, circle = 0 } = {},
  ) {
    L.globalCompositeOperation = "source-over";
    L.globalAlpha = 1;
    L.clearRect(0, 0, 1080, 1920);
    L.drawImage(img, x, y, size, size);
    L.globalCompositeOperation = "soft-light";
    L.globalAlpha = warm ? 0.3 : 0.2;
    L.fillStyle = warm ? "#e08a3c" : C.tint;
    L.fillRect(x, y, size, size);
    L.globalAlpha = 1;
    L.globalCompositeOperation = "destination-in";
    if (circle) {
      L.beginPath();
      L.arc(...circle, 0, TAU);
      L.fill();
    } else {
      const m = L.createLinearGradient(0, y, 0, y + size);
      m.addColorStop(0, top ? "rgba(0,0,0,0)" : "#000");
      m.addColorStop(top || 0.001, "#000");
      m.addColorStop(1 - bottom, "#000");
      m.addColorStop(1, "rgba(0,0,0,0)");
      L.fillStyle = m;
      L.fillRect(0, 0, 1080, 1920);
      const e = L.createLinearGradient(0, 0, 1080, 0);
      e.addColorStop(0, "rgba(0,0,0,.35)");
      e.addColorStop(0.22, "#000");
      e.addColorStop(0.78, "#000");
      e.addColorStop(1, "rgba(0,0,0,.35)");
      L.fillStyle = e;
      L.fillRect(0, 0, 1080, 1920);
    }
    g.drawImage(L.canvas, 0, 0);
  }
  // Close shot, with the zodiac turning around her like a halo.
  function close(t, from, { warm = 0, halo = 1 } = {}) {
    const z = 1 + Math.min(0.05, (t - from) * 0.012),
      size = 1480 * z,
      cy = 640;
    daisy(540 - size / 2, cy - size * 0.36, size, {
      top: 0.12,
      bottom: 0.3,
      warm,
    });
    if (halo) {
      g.save();
      const H = layer.h || (layer.h = layer());
      H.globalCompositeOperation = "source-over";
      H.clearRect(0, 0, 1080, 1920);
      const keep = g;
      // drawn on its own layer so that it can fade out above her shoulders
      haloOn(H, t, cy);
      keep.globalAlpha = halo;
      keep.globalCompositeOperation = "screen";
      keep.drawImage(H.canvas, 0, 0);
      g.restore();
    }
    const v = g.createLinearGradient(0, 1080, 0, 1920);
    v.addColorStop(0, `rgba(${C.ink},0)`);
    v.addColorStop(0.4, `rgba(${C.ink},.78)`);
    v.addColorStop(1, `rgba(${C.ink},.96)`);
    g.fillStyle = v;
    g.fillRect(0, 1080, 1080, 840);
  }
  function haloOn(H, t, cy) {
    H.strokeStyle = GOLD;
    H.fillStyle = GOLD;
    for (const [r, w] of [
      [478, 2.5],
      [532, 4],
    ]) {
      H.lineWidth = w;
      H.beginPath();
      H.arc(540, cy, r, 0, TAU);
      H.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - t * 0.07;
      H.save();
      H.translate(540 + Math.cos(a) * 505, cy + Math.sin(a) * 505);
      H.rotate(a + Math.PI / 2);
      H.font = "40px Sym";
      H.textAlign = "center";
      H.textBaseline = "middle";
      H.fillText(`${String.fromCharCode(0x2648 + i)}\uFE0E`, 0, 0);
      H.restore();
      const b = a + TAU / 24;
      H.lineWidth = 2.5;
      H.beginPath();
      H.moveTo(540 + Math.cos(b) * 480, cy + Math.sin(b) * 480);
      H.lineTo(540 + Math.cos(b) * 530, cy + Math.sin(b) * 530);
      H.stroke();
    }
    H.globalCompositeOperation = "destination-in";
    const m = H.createLinearGradient(0, cy, 0, cy + 260);
    m.addColorStop(0, "#000");
    m.addColorStop(1, "rgba(0,0,0,0)");
    H.fillStyle = m;
    H.fillRect(0, 0, 1080, 1920);
  }
  // Wide shot: Daisy below, the chart graphics above her.
  function wide(t, from, warm = 0) {
    const size = 1080 * (1 + Math.min(0.05, (t - from) * 0.01));
    daisy(540 - size / 2, 790, size, { top: 0.16, bottom: 0.25, warm });
  }
  // A close look at one stretch of the zodiac. Moving bodies ride on two tracks.
  function zoomed(h, R, top, { lit, bodies, mark } = {}) {
    const cx = 540,
      cy = 420 + R;
    band(cx, cy, R, top, { inner: 1 - 210 / R, lit });
    const lons = at(h);
    if (mark) {
      const m = mark.lon ?? lons[N.indexOf(mark.body)];
      line(
        pt(m, top, cx, cy, R - 214),
        pt(m, top, cx, cy, R - 214 - 520 * mark.k),
        6,
        GOLD,
        0.8 * mark.k,
      );
    }
    for (const [n, dy, r] of bodies) {
      const v = lons[N.indexOf(n)];
      line(
        pt(v, top, cx, cy, R - 222),
        pt(v, top, cx, cy, R - dy + r),
        4,
        PALE,
        0.85,
      );
    }
    for (const [n, dy, r, glow] of bodies) {
      const v = lons[N.indexOf(n)];
      planet(n, ...pt(v, top, cx, cy, R - dy), r, { glow });
    }
  }
  // h is in Eastern hours; a video may show another zone (add hours to Eastern time).
  const stamp = (h, y, o = 1, zone = { name: "EASTERN TIME", add: 0 }) => {
    const s = clock(h + zone.add)
      .replace("AM", zone.am ?? "AM")
      .replace("PM", zone.pm ?? "PM");
    text(s, 540, y, 104, { o, fill: IVORY });
    label(zone.name, 540, y + 50, 26, { o });
  };

  // The wheel at hour h, with an angle opening between bodies a and b once q rises above zero.
  // a sits at the higher longitude. The aspect is drawn from the true positions.
  function aspect(t, from, h, a, b, deg, q, tint = GOLD) {
    const lons = at(h),
      cx = 540,
      cy = 800,
      R = 450 * mix(1.08, 1, out(p(t, from, 0.6))),
      ia = N.indexOf(a),
      ib = N.indexOf(b),
      far = lons[ib] + deg,
      top = far - deg / 2,
      lit = {};
    for (const i of [ia, ib])
      lit[Math.floor((((lons[i] % 360) + 360) % 360) / 30)] = q;
    wheel(lons, cx, cy, R, top, {
      dim: (n) => (n === a || n === b ? 1 : mix(1, 0.22, q)),
      lit,
    });
    if (q) {
      g.save();
      g.globalAlpha = 0.2 * q;
      g.fillStyle = tint;
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, R * 0.6, ang(lons[ia], top), ang(lons[ib], top));
      g.closePath();
      g.fill();
      g.restore();
      for (const i of [ia, ib])
        line([cx, cy], pt(lons[i], top, cx, cy, R * 0.6 * q), 9, tint);
      if (deg === 90) {
        const u = pt(lons[ia], top, cx, cy, 62),
          v = pt(lons[ib], top, cx, cy, 62);
        g.strokeStyle = PALE;
        g.lineWidth = 5;
        g.globalAlpha = q;
        g.beginPath();
        g.moveTo(...u);
        g.lineTo(u[0] + v[0] - cx, u[1] + v[1] - cy);
        g.lineTo(...v);
        g.stroke();
        g.globalAlpha = 1;
      }
      text(`${deg}\u00B0`, cx, cy - 125, 92, { o: p(q, 0.6, 0.4) });
      const sp = spread(lons, 14);
      for (const i of [ia, ib])
        planet(
          N[i],
          ...pt(sp[i], top, cx, cy, R * 0.68),
          R * 0.1 * mix(0.7, 1, q),
          { glow: q },
        );
    }
  }
  // ---- props: figures, bubbles and small shapes for the storytelling videos
  const DARK = "#1a0b2c",
    UI = "700 {}px 'Work Sans'";
  const pop = (t, at) => {
    const x = p(t, at, 0.24);
    return x && 0.7 + 0.3 * x + 0.25 * Math.sin(x * Math.PI) * (1 - x);
  };
  const circle = (x, y, r, c, o = 1) => {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  const box = (x, y, w, h, r, c, o = 1) => {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
    g.restore();
  };
  const path = (pts, w, c) => {
    g.save();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.stroke();
    g.restore();
  };
  // runs a drawing scaled about a point, for things that pop in
  const at2 = (x, y, z, f, rot = 0) => {
    if (!z) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(z, z);
    f();
    g.restore();
  };
  const words = (s, x, y, size, more = {}) =>
    text(s, x, y, size, { font: UI, shadow: 0, fill: DARK, ...more });
  function heart(x, y, s, c = "#d8365d", o = 1) {
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0.9);
    g.bezierCurveTo(-1.5, -0.1, -0.9, -1.1, 0, -0.45);
    g.bezierCurveTo(0.9, -1.1, 1.5, -0.1, 0, 0.9);
    g.fill();
    g.restore();
  }
  function spark(x, y, r, o = 1, c = PALE) {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        d = k % 2 ? r * 0.28 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.fill();
    g.restore();
  }
  function tear(x, y, s) {
    g.fillStyle = "#e6f1ff";
    g.beginPath();
    g.moveTo(x, y - s * 1.5);
    g.quadraticCurveTo(x + s * 1.2, y, x, y + s * 0.6);
    g.quadraticCurveTo(x - s * 1.2, y, x, y - s * 1.5);
    g.fill();
  }
  function bubble(x, y, s, size, tail = -1) {
    g.font = UI.replace("{}", size);
    const w = g.measureText(s).width + size * 1.3,
      h = size * 1.8;
    box(-w / 2 + x, y - h / 2, w, h, h / 2, IVORY);
    g.fillStyle = IVORY;
    g.beginPath();
    g.moveTo(x + tail * w * 0.22, y + h * 0.35);
    g.lineTo(x + tail * w * 0.42, y + h * 0.85);
    g.lineTo(x + tail * w * 0.38, y + h * 0.2);
    g.fill();
    words(s, x, y + size * 0.35, size);
  }
  // A silhouette standing behind the sill. Hands are given from the feet up, relative to the person.
  function person(
    x,
    y,
    {
      s = 1,
      l = [-70, -70],
      r = [70, -70],
      hair = "bob",
      tilt = 0,
      sit = 0,
    } = {},
  ) {
    g.save();
    g.translate(x, y + sit);
    g.scale(s, s);
    g.fillStyle = DARK;
    g.beginPath();
    g.moveTo(-58, 40);
    g.lineTo(-62, -150);
    g.quadraticCurveTo(-60, -196, -18, -200);
    g.lineTo(18, -200);
    g.quadraticCurveTo(60, -196, 62, -150);
    g.lineTo(58, 40);
    g.fill();
    for (const [d, h] of [
      [-1, l],
      [1, r],
    ]) {
      const a = [d * 48, -172],
        m = [(a[0] + h[0]) / 2 + d * 24, (a[1] + h[1]) / 2 + 22];
      path([a, m, h], 27, DARK);
      circle(h[0], h[1], 16, DARK);
    }
    g.translate(0, -205);
    g.rotate(tilt);
    box(-13, -22, 26, 40, 8, DARK);
    g.beginPath();
    g.ellipse(0, -52, 36, 42, 0, 0, Math.PI * 2);
    g.fill();
    if (hair === "bob") box(-45, -100, 90, 82, 38, DARK);
    if (hair === "bun") {
      circle(0, -108, 21, DARK);
      box(-39, -97, 78, 48, 30, DARK);
    }
    if (hair === "long") box(-47, -100, 94, 130, 40, DARK);
    if (hair === "curly")
      for (let k = 0; k < 9; k++)
        circle(
          Math.cos(Math.PI * (1 + k / 8)) * 40,
          -62 + Math.sin(Math.PI * (1 + k / 8)) * 38,
          19,
          DARK,
        );
    if (hair === "short") box(-40, -101, 80, 42, 24, DARK);
    g.restore();
  }
  // The app, filling the screen. zooms: [from, to, scale, x, y], easing in and out around a point.
  function app(t, zooms = []) {
    let z = 1,
      x = 540,
      y = 960;
    for (const [a, b, k, u, v] of zooms) {
      const q = ease(p(t, a, 0.5)) * (1 - ease(p(t, b - 0.4, 0.4)));
      if (q) ((z = mix(1, k, q)), (x = u), (y = v));
    }
    g.drawImage(img, x - x * z, y - y * z, 1080 * z, 1920 * z);
  }
  // Her words over the app, on a dark band. lines: [from, to, words, more words].
  function says(t, lines, y = 1330) {
    for (const [a, b, ...rows] of lines) {
      const o = p(t, a, 0.12) * (1 - p(t, b - 0.1, 0.1));
      if (!o) continue;
      const h = rows.length * 78 + 56;
      g.save();
      g.globalAlpha = o;
      box(70, y - 78, 940, h, 34, "rgba(18,7,36,.93)");
      g.strokeStyle = GOLD;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(70, y - 78, 940, h, 34);
      g.stroke();
      rows.forEach((r, i) =>
        words(r, 540, y + 6 + i * 78, 54, { fill: IVORY, max: 880 }),
      );
      g.restore();
    }
  }
  // ---- scenes every brief shares
  const E = 0.06; // a cut lands this long before its word
  function intro(t, day, date) {
    back(t);
    close(t, 0);
    if (t < Q.im - E) {
      label(day, 540, 1300, 46);
      text(date, 540, 1450, 190);
    } else {
      const y = lift(t, Q.im);
      ital("I\u2019m Daisy.", 540, 1300 + y, 110, {
        ...inn(t, Q.im - 0.05, 0.15),
        fill: GOLD,
      });
      text(
        "Daily Chart Brief",
        540,
        1450 + lift(t, Q.brief),
        138,
        inn(t, Q.brief, 0.25),
      );
    }
  }
  // The sky over New York at noon with Daisy in the middle, and the address.
  function ending(
    t,
    s,
    {
      says = "The chart over your city",
      tag = "NEW YORK, 12:00 PM",
      dim,
      extra,
    } = {},
  ) {
    back(t, 0.25);
    const u = out(p(t, s, 0.8)),
      R = 465 * mix(0.8, 1, u),
      cy = 720;
    wheel(at(12), 540, cy, R, 270 + SKY.asc - 180 - 180 + (1 - u) * 40, {
      track: 0.69,
      size: 0.075,
      dim,
    });
    if (extra) extra(540, cy, R, u);
    const r = R * 0.52,
      size = r * 2 * mix(1.5, 1.62, ease(p(t, Q.allEnd - 0.6, 2.4)));
    daisy(540 - size / 2, cy - size * 0.385, size, { circle: [540, cy, r] });
    arc(540, cy, r, 7, GOLD);
    label(tag, 540, 205, 28, { o: 0.85 * u });
    text(says, 540, 1345 + lift(t, Q.see), 104, inn(t, Q.see, 0.3));
    label(
      "CELESTIAL ATLAS",
      540,
      1450 + lift(t, Q.atlas),
      58,
      inn(t, Q.atlas - 0.1, 0.3),
    );
    text("celestialatlas.app", 540, 1540, 66, {
      ...inn(t, Q.atlas + 0.4, 0.3),
      font: "700 {}px 'Work Sans'",
    });
  }
  function cover(
    day,
    title = "Daily Chart",
    by = "Brief with Daisy",
    y = 1540,
    dayY = 1290,
  ) {
    back(3);
    // a film may bring its own ring for the cover in place of the zodiac
    close(0, 0, { halo: film.halo ? 0 : 1 });
    if (film.halo) film.halo();
    label(day, 540, dayY, 42);
    text(title, 540, 1425, 175);
    ital(by, 540, y, 120, { fill: GOLD });
  }

  const film = __FILM__;
  // She has finished speaking by her last frame, so her closing smile holds.
  // Never replay earlier frames here: her lips would move without words.
  const hold = (f) => Math.max(0, Math.min(COUNT - 1, f));
  let latest = 0;
  window.draw = async (t) => {
    const me = ++latest,
      n = hold(Math.round((t < 0 ? film.smile : t) * FPS)),
      i = new Image();
    i.src = `${BASE}/${n}`;
    await i.decode();
    await film.ready; // a film's own pictures, if it has any
    if (me !== latest) return;
    img = i;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    // a film may draw its own cover
    if (t < 0) return film.face ? film.face() : cover(...film.cover);
    film.scene(t);
    // a breath of light on each cut
    const s = film.CUT.filter((c) => c <= t).pop();
    if (s && t - s < 0.14) {
      g.fillStyle = `rgba(255,236,190,${0.32 * (1 - (t - s) / 0.14)})`;
      g.fillRect(0, 0, 1080, 1920);
    }
  };
}
