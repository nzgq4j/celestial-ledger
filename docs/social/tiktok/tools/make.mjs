// Renders the TikTok profile images in the Celestial Atlas style (colours and fonts of
// docs/store/google-play/tools/compose.mjs, mark of the app icon).
// Output in docs/social/tiktok/:
//   avatar-1080.png              profile photo, 1080 x 1080 (TikTok shows it as a circle)
//   banner-tile-1/2/3.png        three 1080 x 1920 covers that read as one banner across a profile row
//   banner-preview.png           the three tiles side by side, for review
// Usage: node docs/social/tiktok/tools/make.mjs [--chart chart.json] [--out dir] [--fonts dir]
//   --chart  draw a calculated chart in the right tile instead of the plain zodiac wheel.
//            The file holds positions only (no birth data):
//            { "bodies": [["sun", 62.83, false], ...], "aspects": [["sun", "jupiter", "soft"], ...],
//              "approximate": ["moon"] }
//            Longitudes are tropical degrees from the app's chart engine. With no birth time there
//            are no houses or angles, and 0 degrees Aries sits at the left. Bodies listed in
//            "approximate" are drawn without a degree label.
//            Keep personal chart files and their output out of the repository.
//   --out    output folder (default docs/social/tiktok)
//   --fonts  @fontsource folder (default celestial-atlas/node_modules/@fontsource)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const OUT = path.resolve(arg("--out") ?? path.resolve(HERE, ".."));
fs.mkdirSync(OUT, { recursive: true });
const CHART = arg("--chart")
  ? JSON.parse(fs.readFileSync(arg("--chart"), "utf8"))
  : null;
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const require = createRequire(path.join(APP, "package.json"));
const { chromium } = require("playwright");
const fontDir = arg("--fonts") ?? path.join(APP, "node_modules/@fontsource");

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
  font(
    "Atlas Symbols",
    "noto-sans-symbols/files/noto-sans-symbols-symbols-400-normal.woff2",
    400,
  ),
  font(
    "Atlas Symbols 2",
    "noto-sans-symbols-2/files/noto-sans-symbols-2-symbols-400-normal.woff2",
    400,
  ),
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
    g += `<text x="${cx + Math.cos(a2) * R * 0.91}" y="${cy + Math.sin(a2) * R * 0.91}" font-size="${R * 0.09}" fill="${c.ink}" fill-opacity=".7" text-anchor="middle" dominant-baseline="central" font-family="'Atlas Symbols','Atlas Symbols 2','DejaVu Sans',sans-serif">${SIGNS[i]}\uFE0E</text>`;
  }
  for (let d = 0; d < 360; d += 5) {
    const a = d * (Math.PI / 180),
      l = d % 30 === 0 ? 0.05 : 0.025;
    g += `<line x1="${cx + Math.cos(a) * R}" y1="${cy + Math.sin(a) * R}" x2="${cx + Math.cos(a) * R * (1 - l)}" y2="${cy + Math.sin(a) * R * (1 - l)}" stroke="${c.gold}" stroke-opacity=".45" stroke-width="2"/>`;
  }
  return g;
}
// A calculated chart on the wheel: 0 degrees Aries at the left, the zodiac running
// anticlockwise, planets on an inner ring, aspect lines in the centre (hard red, soft blue).
const GLYPH = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
};
const SIGN_NAMES = [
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
function chartMarks(cx, cy, R, ch) {
  const at = (lon, r) => {
    const a = Math.PI + (lon * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy - Math.sin(a) * r];
  };
  const bodies = [...ch.bodies].sort((x, y) => x[1] - y[1]);
  // Spread glyphs that sit closer than 9 degrees; ticks and aspect points stay exact.
  const shown = bodies.map(([, lon]) => lon);
  for (let pass = 0; pass < 20; pass++)
    for (let i = 1; i < shown.length; i++)
      if (shown[i] - shown[i - 1] < 9) {
        const mid = (shown[i] + shown[i - 1]) / 2;
        shown[i - 1] = mid - 4.5;
        shown[i] = mid + 4.5;
      }
  const disp = Object.fromEntries(bodies.map(([k], i) => [k, shown[i]]));
  const pos = Object.fromEntries(bodies.map(([k, lon]) => [k, lon]));
  let g = "";
  for (const [a, b, kind] of ch.aspects) {
    const [x1, y1] = at(pos[a], R * 0.34),
      [x2, y2] = at(pos[b], R * 0.34);
    const col = kind === "hard" ? "#d9776f" : "#7fa6e0";
    g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-opacity=".75" stroke-width="3"${kind === "hard" ? "" : ' stroke-dasharray="14 9"'}/>`;
  }
  for (const [k, lon, retro] of bodies) {
    const [tx, ty] = at(lon, R * 0.82),
      [ix, iy] = at(lon, R * 0.78);
    g += `<line x1="${tx}" y1="${ty}" x2="${ix}" y2="${iy}" stroke="${c.gold}" stroke-width="3"/>`;
    const [dx, dy] = at(lon, R * 0.34);
    g += `<circle cx="${dx}" cy="${dy}" r="6" fill="${c.gold}"/>`;
    const r = R * 0.68;
    const [gx, gy] = at(disp[k], r);
    g += `<text x="${gx}" y="${gy}" font-size="${R * 0.1}" fill="${c.ink}" text-anchor="middle" dominant-baseline="central" font-family="'Atlas Symbols','Atlas Symbols 2','DejaVu Sans',sans-serif">${GLYPH[k]}\uFE0E</text>`;
    if (!(ch.approximate ?? []).includes(k)) {
      const d = Math.floor(lon % 30),
        m = Math.floor(((lon % 30) - d) * 60);
      const [lx, ly] = at(disp[k], r - R * 0.125);
      g += `<text x="${lx}" y="${ly}" font-size="${R * 0.042}" fill="${c.ink}" fill-opacity=".72" text-anchor="middle" dominant-baseline="central" font-family="'Work Sans',sans-serif">${d}°${String(m).padStart(2, "0")}${retro ? " ℞" : ""}</text>`;
    }
  }
  return g;
}
// Zodiac ring for a chart: signs placed from 0 degrees Aries at the left, anticlockwise.
function chartWheel(cx, cy, R) {
  const at = (lon, r) => {
    const a = Math.PI + (lon * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy - Math.sin(a) * r];
  };
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.gold}" stroke-opacity=".6" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.82}" fill="none" stroke="${c.gold}" stroke-opacity=".4" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.34}" fill="none" stroke="${c.gold}" stroke-opacity=".3" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = at(i * 30, R * 0.82),
      [x2, y2] = at(i * 30, R);
    g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.gold}" stroke-opacity=".45" stroke-width="2"/>`;
    const [sx, sy] = at(i * 30 + 15, R * 0.91);
    g += `<text x="${sx}" y="${sy}" font-size="${R * 0.085}" fill="${c.gold}" fill-opacity=".85" text-anchor="middle" dominant-baseline="central" font-family="'Atlas Symbols','Atlas Symbols 2','DejaVu Sans',sans-serif">${SIGN_NAMES[i]}\uFE0E</text>`;
  }
  for (let d = 0; d < 360; d += 5) {
    const l = d % 30 === 0 ? 0 : 0.03;
    if (!l) continue;
    const [x1, y1] = at(d, R * 0.82),
      [x2, y2] = at(d, R * (0.82 + l));
    g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c.gold}" stroke-opacity=".4" stroke-width="2"/>`;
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
  ${CHART ? chartWheel(2700, 960, 500) + chartMarks(2700, 960, 500, CHART) : wheel(2700, 960, 470)}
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
