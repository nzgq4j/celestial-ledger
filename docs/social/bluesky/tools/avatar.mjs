// Renders the Bluesky profile avatar (1000x1000 JPEG) to match the banner: the app icon's
// mark (outer ring, dashed inner ring, cross and centre point, with the dot at the top)
// drawn in the gold-to-amber accent gradient on the violet night background, framed by
// a fine-line chart wheel. Bluesky shows avatars as a circle, so everything sits inside it.
// Usage: node docs/social/bluesky/tools/avatar.mjs <out.jpg>
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const APP = fileURLToPath(
  new URL("../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");
const out = process.argv[2] ?? "avatar.jpg";
const S = 1000;
const C = S / 2;

// Deterministic star field.
function stars(n, seed) {
  let x = seed;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  let s = "";
  for (let i = 0; i < n; i++) {
    const cx = r() * S;
    const cy = r() * S;
    const rad = r() < 0.12 ? 2.4 : r() < 0.5 ? 1.6 : 1.1;
    const col = r() < 0.3 ? "#ffc966" : r() < 0.5 ? "#b9a6ff" : "#efe6d2";
    s += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rad}" fill="${col}" fill-opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
  }
  return s;
}

const pt = (a, r) => {
  const t = ((a - 90) * Math.PI) / 180;
  return [C + r * Math.cos(t), C + r * Math.sin(t)];
};
const seg = (a, r1, r2, col, op, w) => {
  const [x1, y1] = pt(a, r1);
  const [x2, y2] = pt(a, r2);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}"/>`;
};

// Fine-line wheel around the mark: two rings, zodiac ticks and twelve spokes.
let wheel = `<circle cx="${C}" cy="${C}" r="430" fill="none" stroke="#ffc966" stroke-opacity="0.3" stroke-width="2"/>
<circle cx="${C}" cy="${C}" r="392" fill="none" stroke="#b9a6ff" stroke-opacity="0.28" stroke-width="1.5"/>`;
for (let a = 0; a < 360; a += 5)
  wheel += seg(a, 430, a % 30 ? 418 : 400, "#ffc966", 0.35, 1.5);
for (let a = 15; a < 360; a += 30)
  wheel += seg(a, 392, 340, "#b9a6ff", 0.18, 1.2);
// Small planet points on the wheel in the three section colours.
[
  [52, "#ffc966"],
  [168, "#b9a6ff"],
  [292, "#7ce6da"],
].forEach(([a, col]) => {
  const [x, y] = pt(a, 392);
  wheel += `<circle cx="${x}" cy="${y}" r="9" fill="${col}"/><circle cx="${x}" cy="${y}" r="18" fill="${col}" fill-opacity="0.18"/>`;
});

// The app mark, scaled from the 64-unit icon (ring r19, dashed ring r13, cross, centre r5).
const k = 13;
const mark = `
<g stroke="url(#acc)" fill="none" stroke-linecap="butt" filter="url(#glow)">
  <circle cx="${C}" cy="${C}" r="${19 * k}" stroke-width="${2.6 * k}"/>
  <circle cx="${C}" cy="${C}" r="${13 * k}" stroke-width="${1.6 * k}" stroke-dasharray="${3 * k} ${2.5 * k}" stroke-opacity="0.85"/>
  <path d="M${C} ${C - 24 * k}V${C + 24 * k}M${C - 24 * k} ${C}H${C + 24 * k}" stroke-width="${1.4 * k}" stroke-opacity="0.85"/>
</g>
<circle cx="${C}" cy="${C}" r="${5 * k}" fill="url(#acc)" filter="url(#glow)"/>
<circle cx="${C}" cy="${C - 19 * k}" r="${3 * k}" fill="#ffd25e" filter="url(#glow)"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a1c72"/><stop offset="0.55" stop-color="#140e3a"/><stop offset="1" stop-color="#08061c"/>
  </linearGradient>
  <radialGradient id="violet" cx="0.5" cy="0.38" r="0.6">
    <stop offset="0" stop-color="#8b6cff" stop-opacity="0.55"/><stop offset="1" stop-color="#8b6cff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="amber" cx="0.15" cy="1" r="0.55">
    <stop offset="0" stop-color="#ff8a2b" stop-opacity="0.25"/><stop offset="1" stop-color="#ff8a2b" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="teal" cx="0.9" cy="0.95" r="0.5">
    <stop offset="0" stop-color="#3fd0c0" stop-opacity="0.18"/><stop offset="1" stop-color="#3fd0c0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffb547" stop-opacity="0.28"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="acc" x1="0.15" y1="0.1" x2="0.85" y2="0.9">
    <stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#ff8a2b"/>
  </linearGradient>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="10" result="b"/>
    <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0.7 0 0 0  0 0 0.3 0 0  0 0 0 0.55 0"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<rect width="${S}" height="${S}" fill="url(#bg)"/>
<rect width="${S}" height="${S}" fill="url(#violet)"/>
<rect width="${S}" height="${S}" fill="url(#amber)"/>
<rect width="${S}" height="${S}" fill="url(#teal)"/>
${stars(220, 11)}
${wheel}
<circle cx="${C}" cy="${C}" r="330" fill="url(#halo)"/>
${mark}
</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: S, height: S },
  deviceScaleFactor: 1,
});
await page.setContent(
  `<!doctype html><html><body style="margin:0">${svg}</body></html>`,
);
await page.screenshot({ path: out, type: "jpeg", quality: 92 });
await browser.close();
console.log(out, fs.statSync(out).size, "bytes");
