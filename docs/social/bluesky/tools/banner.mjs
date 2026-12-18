// Renders the Bluesky profile banner (1500x500 JPEG) in the app's current style:
// violet night gradient, gold-to-amber gradient wordmark, bright icon tiles as on the
// section headings, and a fine-line chart wheel.
// Usage: node docs/social/bluesky/tools/banner.mjs <out.jpg>
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const APP = fileURLToPath(
  new URL("../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");
const out = process.argv[2] ?? "banner.jpg";

const fontDir = `${APP}node_modules/@fontsource/work-sans/files`;
const font = (w) =>
  `@font-face{font-family:'Work Sans';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, `work-sans-latin-${w}-normal.woff2`)).toString("base64")}) format('woff2');}`;
const icon = (name, color) =>
  fs
    .readFileSync(`${APP}node_modules/ionicons/dist/svg/${name}.svg`, "utf8")
    .replace("<svg ", `<svg width="34" height="34" style="color:${color}" `)
    .replaceAll("stroke:#000", "stroke:currentColor")
    .replaceAll("fill:#000", "fill:currentColor")
    .replace(/class="ionicon"/, 'fill="currentColor" stroke="currentColor"');

// Deterministic star field.
function stars(n, w, h, seed) {
  let x = seed;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: n }, () => {
    const s = r() < 0.12 ? 3 : r() < 0.5 ? 2 : 1.5;
    const c = r() < 0.3 ? "#ffc966" : r() < 0.5 ? "#b9a6ff" : "#efe6d2";
    return `<i style="left:${(r() * w).toFixed(0)}px;top:${(r() * h).toFixed(0)}px;width:${s}px;height:${s}px;opacity:${(0.25 + r() * 0.6).toFixed(2)};background:${c}"></i>`;
  }).join("");
}

// Fine-line chart wheel: rings, twelve house spokes, zodiac ticks.
function wheel(size) {
  const c = size / 2;
  const R = [c - 4, c - 40, c - 120, c - 200];
  const line = (a, r1, r2, w, o) => {
    const t = (a * Math.PI) / 180;
    return `<line x1="${c + r1 * Math.cos(t)}" y1="${c + r1 * Math.sin(t)}" x2="${c + r2 * Math.cos(t)}" y2="${c + r2 * Math.sin(t)}" stroke="#ffc966" stroke-opacity="${o}" stroke-width="${w}"/>`;
  };
  let s = R.map(
    (r, i) =>
      `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${i % 2 ? "#b9a6ff" : "#ffc966"}" stroke-opacity="${i === 0 ? 0.32 : 0.22}" stroke-width="${i === 0 ? 1.6 : 1.1}" ${i === 2 ? 'stroke-dasharray="4 6"' : ""}/>`,
  ).join("");
  for (let a = 0; a < 360; a += 30) s += line(a, R[3], R[0], 1, 0.22);
  for (let a = 0; a < 360; a += 5)
    s += line(a, R[0], R[0] - (a % 30 ? 10 : 22), 1, 0.3);
  // A few aspect chords inside the wheel.
  const pt = (a, r) => [
    c + r * Math.cos((a * Math.PI) / 180),
    c + r * Math.sin((a * Math.PI) / 180),
  ];
  [
    [20, 140, "#ffc966"],
    [140, 260, "#b9a6ff"],
    [260, 20, "#7ce6da"],
    [80, 170, "#b9a6ff"],
  ].forEach(([a, b, col]) => {
    const [x1, y1] = pt(a, R[3]);
    const [x2, y2] = pt(b, R[3]);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-opacity="0.35" stroke-width="1.2"/>`;
    s += `<circle cx="${x1}" cy="${y1}" r="4" fill="${col}" fill-opacity="0.8"/>`;
  });
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${s}</svg>`;
}

const tile = (cls, ic, label) =>
  `<div class="chip"><span class="tile ${cls}">${ic}</span><span>${label}</span></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font(500)}${font(600)}${font(800)}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1500px;height:500px;overflow:hidden;font-family:'Work Sans';color:#efe6d2;
 background:
  radial-gradient(ellipse 60% 90% at 50% -10%, rgba(139,108,255,0.45) 0%, rgba(139,108,255,0) 70%),
  radial-gradient(ellipse 40% 70% at 8% 110%, rgba(255,138,43,0.22) 0%, rgba(255,138,43,0) 70%),
  radial-gradient(ellipse 40% 70% at 95% 105%, rgba(63,208,192,0.16) 0%, rgba(63,208,192,0) 70%),
  linear-gradient(180deg,#1d1458 0%,#0f0b2a 55%,#08061c 100%);position:relative}
.stars i{position:absolute;border-radius:50%}
.wheel{position:absolute;right:-150px;top:-200px;opacity:.9}
.wheel2{position:absolute;left:-260px;bottom:-330px;opacity:.55}
.main{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding-bottom:10px}
.eyebrow{font-weight:600;font-size:20px;letter-spacing:.32em;text-transform:uppercase;color:#ffc966}
h1{font-weight:800;font-size:112px;line-height:1;letter-spacing:-0.02em;
 background:linear-gradient(135deg,#ffd25e 0%,#ff8a2b 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
 filter:drop-shadow(0 10px 30px rgba(255,138,43,0.25))}
.row{display:flex;gap:18px}
.chip{display:flex;align-items:center;gap:14px;padding:10px 24px 10px 10px;border-radius:999px;font-weight:600;font-size:24px;color:#efe6d2;
 background:linear-gradient(180deg,rgba(139,108,255,0.18),rgba(139,108,255,0.06));border:1px solid rgba(185,166,255,0.28)}
.tile{width:56px;height:56px;border-radius:18px;display:grid;place-items:center}
.amber{color:#ffc966;background:linear-gradient(180deg,rgba(255,181,71,.3),rgba(255,181,71,.08));border:1px solid rgba(255,181,71,.55);box-shadow:0 8px 20px -12px #ffc966}
.violet{color:#b9a6ff;background:linear-gradient(180deg,rgba(139,108,255,.32),rgba(139,108,255,.08));border:1px solid rgba(139,108,255,.6);box-shadow:0 8px 20px -12px #b9a6ff}
.teal{color:#7ce6da;background:linear-gradient(180deg,rgba(63,208,192,.28),rgba(63,208,192,.08));border:1px solid rgba(63,208,192,.55);box-shadow:0 8px 20px -12px #7ce6da}
</style></head><body>
<div class="stars">${stars(260, 1500, 500, 7)}</div>
<div class="wheel">${wheel(780)}</div>
<div class="wheel2">${wheel(680)}</div>
<div class="main">
 <div class="eyebrow">Daily reflection · celestialatlas.app</div>
 <h1>Celestial Atlas</h1>
 <div class="row">
  ${tile("amber", icon("sparkles-outline", "#ffc966"), "Astrology")}
  ${tile("violet", icon("calculator-outline", "#b9a6ff"), "Numerology")}
  ${tile("teal", icon("albums-outline", "#7ce6da"), "Tarot")}
 </div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1500, height: 500 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, type: "jpeg", quality: 92 });
await browser.close();
console.log(out, fs.statSync(out).size, "bytes");
