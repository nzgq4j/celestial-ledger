// Renders the TikTok profile images in the Celestial Atlas style (colours and fonts of
// docs/store/google-play/tools/compose.mjs, mark of the app icon).
// Output in docs/social/tiktok/:
//   avatar-1080.png              profile photo, 1080 x 1080 (TikTok shows it as a circle)
//   banner-tile-1/2/3.png        three 1080 x 1920 covers that read as one banner across a profile row
//   banner-preview.png           the three tiles side by side, for review
// Usage: node docs/social/tiktok/tools/make.mjs [fontsource dir]
// The fontsource dir defaults to celestial-atlas/node_modules/@fontsource.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "..");
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const require = createRequire(path.join(APP, "package.json"));
const { chromium } = require("playwright");
const fontDir = process.argv[2] ?? path.join(APP, "node_modules/@fontsource");

const c = {
  bg1: "#0a1128",
  bg2: "#16234a",
  ink: "#efe6d2",
  gold: "#e3c27e",
  dim: "#c9a75a",
};
const font = (fam, file, weight) =>
  `@font-face{font-family:'${fam}';font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, file)).toString("base64")}) format('woff2');}`;
const FONTS = [
  font(
    "Cormorant Garamond",
    "cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
    500,
  ),
  font(
    "Cormorant Garamond",
    "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
    600,
  ),
  font("Work Sans", "work-sans/files/work-sans-latin-500-normal.woff2", 500),
  font("Work Sans", "work-sans/files/work-sans-latin-600-normal.woff2", 600),
].join("");

// Fixed star field (seeded), so every render is identical.
function stars(w, h, n, seed) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = (r() * w).toFixed(1),
      y = (r() * h).toFixed(1);
    const rad = (0.8 + r() * 1.8).toFixed(2),
      o = (0.25 + r() * 0.55).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c.ink}" opacity="${o}"/>`;
  }
  return out;
}

// The app icon's mark: outer ring, dashed inner ring, cross lines, centre and top dots.
const mark = (cx, cy, R) => `
  <g>
    <line x1="${cx - R * 1.16}" y1="${cy}" x2="${cx + R * 1.16}" y2="${cy}" stroke="${c.dim}" stroke-opacity=".75" stroke-width="${R * 0.05}"/>
    <line x1="${cx}" y1="${cy - R * 1.16}" x2="${cx}" y2="${cy + R * 1.16}" stroke="${c.dim}" stroke-opacity=".75" stroke-width="${R * 0.05}"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.71}" fill="none" stroke="${c.dim}" stroke-opacity=".75" stroke-width="${R * 0.05}" stroke-dasharray="${R * 0.12} ${R * 0.09}"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.gold}" stroke-width="${R * 0.075}"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.19}" fill="${c.gold}"/>
    <circle cx="${cx}" cy="${cy - R}" r="${R * 0.11}" fill="${c.gold}"/>
  </g>`;

const avatar = `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}body{width:1080px;height:1080px;overflow:hidden;background:radial-gradient(70% 70% at 50% 42%, ${c.bg2} 0%, ${c.bg1} 72%)}
</style></head><body><svg width="1080" height="1080" viewBox="0 0 1080 1080">
  ${stars(1080, 1080, 70, 11)}
  <circle cx="540" cy="540" r="380" fill="${c.gold}" opacity=".05"/>
  ${mark(540, 540, 300)}
</svg></body></html>`;

// Banner: one 3240 x 1920 composition cut into three tiles. A zodiac wheel arcs across the
// right two tiles; the name and line sit in the vertical middle so a centred crop keeps them.
const SIGNS = [
  "♈",
  "♉",
  "♊",
  "♋",
  "♌",
  "♍",
  "♎",
  "♏",
  "♐",
  "♑",
  "♒",
  "♓",
];
function wheel(cx, cy, R) {
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.gold}" stroke-opacity=".55" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.82}" fill="none" stroke="${c.gold}" stroke-opacity=".35" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.42}" fill="none" stroke="${c.gold}" stroke-opacity=".25" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 - 90) * (Math.PI / 180),
      a2 = a + (15 * Math.PI) / 180;
    g += `<line x1="${cx + Math.cos(a) * R * 0.42}" y1="${cy + Math.sin(a) * R * 0.42}" x2="${cx + Math.cos(a) * R}" y2="${cy + Math.sin(a) * R}" stroke="${c.gold}" stroke-opacity=".28" stroke-width="2"/>`;
    g += `<text x="${cx + Math.cos(a2) * R * 0.91}" y="${cy + Math.sin(a2) * R * 0.91}" font-size="${R * 0.09}" fill="${c.ink}" fill-opacity=".7" text-anchor="middle" dominant-baseline="central" font-family="'Noto Sans Symbols 2','DejaVu Sans',sans-serif">${SIGNS[i]}\uFE0E</text>`;
  }
  for (let d = 0; d < 360; d += 5) {
    const a = d * (Math.PI / 180),
      l = d % 30 === 0 ? 0.05 : 0.025;
    g += `<line x1="${cx + Math.cos(a) * R}" y1="${cy + Math.sin(a) * R}" x2="${cx + Math.cos(a) * R * (1 - l)}" y2="${cy + Math.sin(a) * R * (1 - l)}" stroke="${c.gold}" stroke-opacity=".45" stroke-width="2"/>`;
  }
  return g;
}
const banner = `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}body{width:3240px;height:1920px;overflow:hidden;position:relative;background:radial-gradient(70% 90% at 50% 50%, ${c.bg2} 0%, ${c.bg1} 70%);font-family:'Work Sans',sans-serif}
  svg{position:absolute;inset:0}
  .txt{position:absolute;left:1080px;top:0;height:1920px;width:1080px;box-sizing:border-box;padding:0 90px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  .eyebrow{color:${c.gold};font-weight:600;font-size:29px;letter-spacing:.16em;text-transform:uppercase}
  h1{margin:28px 0 0;color:${c.ink};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:200px;line-height:.92}
  p{margin:44px 0 0;color:${c.ink};opacity:.82;font-size:46px;line-height:1.4;max-width:820px}
</style></head><body><svg width="3240" height="1920" viewBox="0 0 3240 1920">
  ${stars(3240, 1920, 260, 7)}
  ${wheel(2700, 960, 470)}
  <circle cx="540" cy="960" r="420" fill="${c.gold}" opacity=".05"/>
  ${mark(540, 960, 300)}
</svg>
<div class="txt"><div class="eyebrow">Astrology · Numerology · Tarot</div><h1>Celestial<br>Atlas</h1>
<p>A daily space for reflection, calculated from your birth chart.</p></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setViewportSize({ width: 1080, height: 1080 });
await page.setContent(avatar, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(OUT, "avatar-1080.png") });

await page.setViewportSize({ width: 3240, height: 1920 });
await page.setContent(banner, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const full = await page.screenshot();
for (let i = 0; i < 3; i++)
  await page.screenshot({
    path: path.join(OUT, `banner-tile-${i + 1}.png`),
    clip: { x: i * 1080, y: 0, width: 1080, height: 1920 },
  });
// Preview at half size, with gaps like a profile row.
await page.setViewportSize({ width: 1640, height: 960 });
await page.setContent(
  `<body style="margin:0;background:#000;display:flex;gap:10px">${[0, 1, 2]
    .map(
      (i) =>
        `<div style="width:540px;height:960px;background:url(data:image/png;base64,${full.toString("base64")}) -${i * 540}px 0/1620px 960px"></div>`,
    )
    .join("")}</body>`,
);
await page.screenshot({ path: path.join(OUT, "banner-preview.png") });
await browser.close();
console.log("done:", OUT);
