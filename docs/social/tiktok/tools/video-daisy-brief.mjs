// Daisy's daily chart brief for TikTok. Daisy (an invented character) speaks in black and white;
// the charts are drawn here in gold on purple, and every position, time and aspect comes from sky.json,
// made with the app's own engine by sky-daily-brief.ts.
// Inputs in the post folder: daisy.mp4 (the talking picture), voiceover.mp3, music.mp3, timing.json, sky.json.
// Usage: node docs/social/tiktok/tools/video-daisy-brief.mjs [--still seconds,seconds dir]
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
} from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "daisy-jan-3");
const timing = readTiming(DIR);
const { cue: Q, total: TOTAL } = timing;
const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
const face = (family, file, more = "") =>
  `@font-face{font-family:${family};${more}src:url(data:font/woff2;base64,${fs.readFileSync(req.resolve(`@fontsource/${file}`)).toString("base64")}) format('woff2');}`;
const CSS =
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

// Daisy's frames, served to the page one at a time.
const frames = fs.mkdtempSync(path.join(os.tmpdir(), "daisy-"));
execFileSync("ffmpeg", [
  ...["-loglevel", "error", "-i", path.join(DIR, "daisy.mp4")],
  ...["-vf", `fps=${FPS},format=gray`, "-q:v", "2"],
  path.join(frames, "%05d.jpg"),
]);
const COUNT = fs.readdirSync(frames).length;
const server = http
  .createServer((q, r) => {
    const n = Number(q.url.slice(1));
    r.setHeader("access-control-allow-origin", "*");
    r.setHeader("content-type", "image/jpeg");
    r.end(
      fs.readFileSync(
        path.join(frames, `${String(n + 1).padStart(5, "0")}.jpg`),
      ),
    );
  })
  .listen(0, "127.0.0.1");
await new Promise((ok) => server.on("listening", ok));

function page() {
  const g = document.getElementById("c").getContext("2d");
  const TAU = Math.PI * 2;
  const INK = "#0b0614",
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
  const MEET = event("moon 0 venus"),
    SQUARE = event("venus 90 jupiter"),
    ENTER = event("moon enters Sagittarius");
  const clock = (h) => {
    const m = Math.floor(h * 60 + 1e-6);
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
    moon: ["#ffffff", "#a9a3c9"],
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
    l.addColorStop(0, "#43206b");
    l.addColorStop(0.55, "#1d0d38");
    l.addColorStop(1, INK);
    g.fillStyle = l;
    g.fillRect(0, 0, 1080, 1920);
    if (warm > 0) {
      const w = g.createRadialGradient(540, 700, 40, 540, 800, 1250);
      w.addColorStop(0, "#c9722e");
      w.addColorStop(0.5, "#6d2540");
      w.addColorStop(1, "#160820");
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
    g.fillStyle = "#1a0b2c";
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
    L.fillStyle = warm ? "#e08a3c" : "#6a35c9";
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
    v.addColorStop(0, "rgba(11,6,20,0)");
    v.addColorStop(0.4, "rgba(11,6,20,.78)");
    v.addColorStop(1, "rgba(11,6,20,.96)");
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
  const stamp = (h, y, o = 1) => {
    const s = clock(h);
    text(s, 540, y, 104, { o, fill: IVORY });
    label("EASTERN TIME", 540, y + 50, 26, { o });
  };

  // ---- the film
  const E = 0.06;
  const CUT = [
    0,
    Q.morning,
    Q.feel,
    Q.at1255,
    Q.bigger,
    Q.cut,
    Q.exhale + 0.35,
    Q.breathe,
    Q.merc,
    Q.deep,
    Q.see,
  ].map((x) => Math.max(0, x - E));
  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k],
      e = CUT[k + 1];
    if (k === 0) {
      back(t);
      close(t, s);
      if (t < Q.im - E) {
        label("SUNDAY", 540, 1300, 46);
        text("January 3", 540, 1450, 190);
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
    } else if (k === 1) {
      const u = ease(p(t, s, Q.scorpio - s)),
        h = mix(0, MEET.t, u),
        hit = p(t, Q.scorpio - 0.1, 0.3);
      back(t);
      const lit = { 7: 0.35 + 0.65 * hit };
      zoomed(h, 1500, 236, {
        lit,
        mark: { body: "venus", k: hit },
        bodies: [
          ["venus", 320, 74, hit],
          ["moon", 510, 88, hit],
        ],
      });
      stamp(h, 250);
      if (t < Q.meets - 0.5)
        ital("This morning\u2026", 540, 1330, 120, inn(t, s, 0.15));
      text("Moon meets Venus", 540, 1330 + lift(t, Q.meets - 0.45), 128, {
        ...inn(t, Q.meets - 0.45),
      });
      ital("in Scorpio", 540, 1455 + lift(t, Q.scorpio), 110, {
        ...inn(t, Q.scorpio),
        fill: GOLD,
      });
    } else if (k === 2) {
      back(t);
      close(t, s);
      if (t < Q.tell - E) {
        ital("You\u2019ll feel", 540, 1310, 110, { ...inn(t, s, 0.12) });
        text("everything.", 540, 1470 + lift(t, Q.everything), 200, {
          ...inn(t, Q.everything, 0.2),
          fill: GOLD,
        });
      } else {
        ital("You\u2019ll tell", 540, 1310, 110, { ...inn(t, Q.tell, 0.12) });
        text("no one.", 540, 1450, 120, { ...inn(t, Q.tell + 0.45, 0.2) });
      }
    } else if (k === 3) {
      back(t);
      const h = mix(MEET.t, SQUARE.t, ease(p(t, s, Q.squares - s))),
        lons = at(h),
        q = out(p(t, Q.squares, 0.7)),
        cx = 540,
        cy = 800,
        R = 450 * mix(1.08, 1, out(p(t, s, 0.6))),
        top = 191,
        v = lons[3],
        j = lons[5];
      wheel(lons, cx, cy, R, top, {
        dim: (n) =>
          n === "venus" || n === "jupiter"
            ? 1
            : mix(1, 0.22, p(t, Q.squares, 0.4)),
        lit: { 7: q, 4: q },
      });
      if (q) {
        const c = [cx, cy];
        g.save();
        g.globalAlpha = 0.2 * q;
        g.fillStyle = GOLD;
        g.beginPath();
        g.moveTo(...c);
        g.arc(cx, cy, R * 0.6, ang(v, top), ang(j, top));
        g.closePath();
        g.fill();
        g.restore();
        for (const x of [v, j]) {
          const f = pt(x, top, cx, cy, R * 0.6 * q);
          line(c, f, 9, GOLD);
        }
        const a = pt(v, top, cx, cy, 62),
          b = pt(j, top, cx, cy, 62);
        g.strokeStyle = PALE;
        g.lineWidth = 5;
        g.globalAlpha = q;
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(a[0] + b[0] - cx, a[1] + b[1] - cy);
        g.lineTo(...b);
        g.stroke();
        g.globalAlpha = 1;
        text("90\u00B0", cx, cy - 135, 92, { o: p(t, Q.squares + 0.4, 0.25) });
        const sp = spread(lons, 14);
        planet(
          "venus",
          ...pt(sp[3], top, cx, cy, R * 0.68),
          R * 0.1 * mix(0.7, 1, q),
          { glow: q },
        );
        planet(
          "jupiter",
          ...pt(sp[5], top, cx, cy, R * 0.68),
          R * 0.1 * mix(0.7, 1, q),
          { glow: q },
        );
      }
      stamp(h, 230);
      text(
        "Venus squares",
        540,
        1430 + lift(t, Q.squares),
        124,
        inn(t, Q.squares),
      );
      text("Jupiter", 540, 1560 + lift(t, Q.jupiter), 150, {
        ...inn(t, Q.jupiter),
        fill: GOLD,
      });
    } else if (k === 4) {
      back(t);
      const r = mix(130, 350, ease(p(t, s, e - s - 0.3)));
      jupiter(540, 470, r, t);
      wide(t, s);
      const w =
        t < Q.crush - E
          ? ["bigger", Q.big2, 150]
          : t < Q.cart - E
            ? ["The crush.", Q.crush, 170]
            : t < Q.para - E
              ? ["The cart.", Q.cart, 215]
              : ["The paragraph.", Q.para, 260];
      if (w[0] === "bigger") {
        text("Everything", 540, 420, 130, inn(t, s, 0.12));
        text("gets bigger.", 540, 560 + lift(t, w[1]), 150, {
          ...inn(t, w[1] - 0.3, 0.2),
          fill: GOLD,
        });
      } else {
        const z = 1 + 0.12 * p(t, w[1], 1.6);
        text(w[0], 540, 520, w[2] * z, {
          ...inn(t, w[1] - E, 0.1),
          max: 1000,
          fill: IVORY,
        });
        if (t > Q.para + 0.6)
          ital("you\u2019re about to send", 540, 650, 92, {
            ...inn(t, Q.para + 0.6, 0.2),
            fill: GOLD,
          });
      }
    } else if (k === 5) {
      back(t);
      close(t, s);
      const c = out(p(t, Q.half, 0.28)),
        X = 28 * c;
      for (const d of [-1, 1]) {
        g.save();
        g.translate(d * X * 0.6, d * X * 0.9);
        g.beginPath();
        if (d < 0) {
          g.moveTo(0, 1100);
          g.lineTo(1080, 1100);
          g.lineTo(1080, 1360);
          g.lineTo(0, 1460);
        } else {
          g.moveTo(0, 1460);
          g.lineTo(1080, 1360);
          g.lineTo(1080, 1800);
          g.lineTo(0, 1800);
        }
        g.closePath();
        g.clip();
        text("Cut it in half.", 540, 1465, 185, {
          ...inn(t, s, 0.1),
          max: 860,
        });
        g.restore();
      }
      if (c) {
        const f = 1 - p(t, Q.half + 0.1, 0.45);
        line([-20, 1462], [1100 * c, 1462 - 103 * c], 8, PALE, f);
      }
    } else if (k === 6) {
      const u = ease(p(t, s + 0.1, Q.sag + 0.35 - s)),
        h = mix(SQUARE.t, ENTER.t + 1.2, u),
        over = p(h, ENTER.t - 0.15, 1.1);
      back(t, over);
      zoomed(h, 1500, 240, {
        mark: { lon: 240, k: 1 },
        lit: { 7: 0.5 * (1 - over), 8: over },
        bodies: [["moon", 410, 110, 0.25 + 0.75 * over]],
      });
      stamp(Math.min(h, ENTER.t), 250);
      text(
        "Moon enters",
        540,
        1330 + lift(t, Q.then + 0.9),
        124,
        inn(t, Q.then + 0.9),
      );
      text("Sagittarius", 540, 1470 + lift(t, Q.sag), 170, {
        ...inn(t, Q.sag),
        fill: "#ffd98a",
      });
    } else if (k === 7) {
      back(t, 1);
      close(t, s, { warm: 1 });
      ital("And you can", 540, 1310, 110, inn(t, s, 0.12));
      text("breathe again.", 540, 1460 + lift(t, Q.breathe + 0.4), 165, {
        ...inn(t, Q.breathe + 0.4, 0.25),
        fill: "#ffd98a",
      });
    } else if (k === 8) {
      back(t, 0.35);
      const a = 1 - p(t, Q.plan - 0.1, 0.25);
      if (a > 0) {
        g.save();
        g.globalAlpha = a;
        const lons = at(12),
          top = 283.7,
          R = 1500,
          cy = 1650;
        band(540, cy, R, top, {
          inner: 1 - 150 / R,
          lit: { 9: p(t, Q.capricorn, 0.3) },
        });
        g.globalAlpha = a;
        // discs sit side by side; the fine lines point to their exact degrees
        for (const [n, i, dx] of [
          ["sun", 0, 1],
          ["mercury", 2, -1],
        ]) {
          const o = out(p(t, n === "sun" ? Q.merc + 0.7 : s, 0.35)),
            x = 540 + dx * 100;
          line(
            pt(lons[i], top, 540, cy, R - 158),
            [x, 400],
            4,
            PALE,
            0.85 * o * a,
          );
          planet(n, x, 470, n === "sun" ? 92 : 78, { o: o * a, glow: 0.6 });
        }
        g.restore();
      }
      wide(t, s, 0.35);
      label("MERCURY + SUN IN CAPRICORN", 540, 660, 34, {
        o: a * p(t, Q.capricorn - 0.7, 0.3),
      });
      if (t > Q.plan) {
        text(
          "One plan.",
          540,
          420 + lift(t, Q.oneplan - 0.1),
          200,
          inn(t, Q.oneplan - 0.1),
        );
        const w = p(t, Q.write + 0.1, 0.75);
        g.save();
        g.beginPath();
        g.rect(0, 470, 180 + 740 * w, 220);
        g.clip();
        ital("Write it down.", 540, 590, 130, { fill: GOLD });
        line([190, 640], [890, 640], 5, GOLD);
        g.restore();
        if (w > 0 && w < 1) {
          g.fillStyle = PALE;
          g.beginPath();
          g.arc(180 + 740 * w, 600 + Math.sin(t * 40) * 14, 9, 0, TAU);
          g.fill();
        }
      }
    } else if (k === 9) {
      const f = p(t, Q.out - E, 0.35);
      back(t, f);
      close(t, s, { warm: f > 0.5 ? 1 : 0 });
      const X = (h) => 110 + (860 * h) / 24,
        now = f
          ? mix(ENTER.t, 24, ease(p(t, Q.out, 1.2)))
          : mix(0, ENTER.t, ease(p(t, s, Q.four + 0.2 - s)));
      if (!f) {
        text("Go deep", 540, 1330, 180, inn(t, s, 0.12));
        ital("before four.", 540, 1450 + lift(t, Q.four - 0.3), 110, {
          ...inn(t, Q.four - 0.3, 0.2),
          fill: GOLD,
        });
      } else {
        text("Get out", 540, 1330, 180, { fill: "#ffd98a", o: f });
        ital("after.", 540, 1450 + lift(t, Q.after), 110, inn(t, Q.after, 0.2));
      }
      line([X(0), 1555], [X(24), 1555], 6, "#6f5a8f");
      line([X(0), 1555], [X(Math.min(now, ENTER.t)), 1555], 12, "#a970ff");
      if (now > ENTER.t)
        line([X(ENTER.t), 1555], [X(now), 1555], 12, "#ffb347");
      for (const x of [MEET, SQUARE, ENTER]) {
        const on = now >= x.t - 0.01;
        g.fillStyle = on ? PALE : "#6f5a8f";
        g.beginPath();
        g.arc(X(x.t), 1555, 15, 0, TAU);
        g.fill();
        text(clock(x.t).slice(0, -3), X(x.t), 1614, 34, {
          font: "700 {}px 'Work Sans'",
          fill: on ? IVORY : "#a595c0",
        });
      }
    } else {
      back(t, 0.25);
      const u = out(p(t, s, 0.8)),
        R = 465 * mix(0.8, 1, u),
        cy = 720;
      wheel(at(12), 540, cy, R, 270 + SKY.asc - 180 - 180 + (1 - u) * 40, {
        track: 0.69,
        size: 0.075,
      });
      const r = R * 0.52,
        size = r * 2 * mix(1.5, 1.62, ease(p(t, Q.allEnd - 0.6, 2.4)));
      daisy(540 - size / 2, cy - size * 0.385, size, { circle: [540, cy, r] });
      arc(540, cy, r, 7, GOLD);
      label("NEW YORK, 12:00 PM", 540, 205, 28, { o: 0.85 * u });
      text(
        "The chart over your city",
        540,
        1345 + lift(t, Q.see),
        104,
        inn(t, Q.see, 0.3),
      );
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
    if ([1, 3, 4, 6, 8].includes(k))
      label("CELESTIAL ATLAS", 540, 120, 26, { o: 0.85 });
    // a breath of light on each cut
    if (k && t - s < 0.14) {
      g.fillStyle = `rgba(255,236,190,${0.32 * (1 - (t - s) / 0.14)})`;
      g.fillRect(0, 0, 1080, 1920);
    }
  }
  function jupiter(x, y, r, t) {
    const h = g.createRadialGradient(x, y, r * 0.9, x, y, r * 1.5);
    h.addColorStop(0, "rgba(255,190,110,.4)");
    h.addColorStop(1, "rgba(255,190,110,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 1080, 1920);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.clip();
    g.translate(x, y);
    g.rotate(-0.12);
    const B = [
      "#7a3b22",
      "#a65e33",
      "#5e2a1c",
      "#b87646",
      "#8a4527",
      "#c48a5a",
      "#6b3020",
      "#a65e33",
      "#7a3b22",
    ];
    B.forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      const y0 = (-1 + (i * 2) / 9) * r;
      g.moveTo(-r * 1.1, r * 1.2);
      for (let q = -11; q <= 11; q++)
        g.lineTo(
          (q / 10) * r,
          y0 + Math.sin(q * 0.9 + i * 2 + t * 0.8) * r * 0.018,
        );
      g.lineTo(r * 1.1, r * 1.2);
      g.fill();
    });
    g.fillStyle = "#8e2f22";
    g.beginPath();
    g.ellipse(r * (0.45 - t * 0.01), r * 0.4, r * 0.2, r * 0.11, 0, 0, TAU);
    g.fill();
    const l = g.createRadialGradient(
      -r * 0.4,
      -r * 0.4,
      r * 0.2,
      0,
      0,
      r * 1.05,
    );
    l.addColorStop(0, "rgba(11,6,20,.12)");
    l.addColorStop(1, "rgba(11,6,20,.82)");
    g.fillStyle = l;
    g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    g.restore();
    arc(x, y, r, 4, GOLD);
  }
  function cover() {
    back(3);
    close(0, 0);
    label("SUNDAY, JANUARY 3", 540, 1290, 42);
    text("Daily Chart", 540, 1425, 175);
    ital("Brief with Daisy", 540, 1540, 120, { fill: GOLD });
  }

  // She has finished speaking by her last frame, so her closing smile holds.
  // Never replay earlier frames here: her lips would move without words.
  const hold = (f) => Math.max(0, Math.min(COUNT - 1, f));
  let latest = 0;
  window.draw = async (t) => {
    const me = ++latest,
      n = hold(Math.round((t < 0 ? 38.7 : t) * FPS)),
      i = new Image();
    i.src = `${BASE}/${n}`;
    await i.decode();
    if (me !== latest) return;
    img = i;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    if (t < 0) cover();
    else scene(t);
  };
}

const data = {
  SKY: JSON.parse(fs.readFileSync(path.join(DIR, "sky.json"), "utf8")),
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
  .join("")}(${page})()</script></body></html>`;

const fx = soundTrack(TOTAL);
fx.chime(0.05, 0.03);
for (const c of [Q.morning, Q.at1255, Q.then - 0.55, Q.see])
  fx.whoosh(c - 0.2, 0.45, 0.3);
fx.chime(Q.scorpio, 0.035);
fx.boom(Q.jupiter, false);
fx.snap(Q.half, 0.5);
fx.whoosh(Q.half - 0.05, 0.2, 0.45);
fx.chime(Q.sag + 0.2, 0.045);
fx.chime(Q.atlas, 0.035);

try {
  await build({ dir: DIR, html, timing, fx, coverAt: -1, crf: 21 });
} finally {
  server.close();
  fs.rmSync(frames, { recursive: true });
}
