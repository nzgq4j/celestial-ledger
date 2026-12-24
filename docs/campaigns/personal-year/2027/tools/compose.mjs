// Composes the 2027 Personal Year custom store listing images from the raw captures made by
// capture.mjs. Same frame, fonts and background as docs/store/google-play/tools/compose.mjs.
// Phone screenshots: 1080x1920 PNG (9:16). Feature graphic concept: 1024x500 PNG.
// Usage: node compose.mjs <raw dir> <out dir>
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";
const APP = fileURLToPath(
  new URL("../../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");

const [rawDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const fontDir = `${APP}node_modules/@fontsource`;
const font = (fam, file, weight) =>
  `@font-face{font-family:'${fam}';font-weight:${weight};src:url('${pathToFileURL(path.join(fontDir, file)).href}') format('woff2');}`;
const FONTS = [
  font(
    "Cormorant Garamond",
    "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
    600,
  ),
  font("Work Sans", "work-sans/files/work-sans-latin-500-normal.woff2", 500),
  font("Work Sans", "work-sans/files/work-sans-latin-600-normal.woff2", 600),
].join("");
const C = {
  bg1: "#0a1128",
  bg2: "#16234a",
  ink: "#efe6d2",
  gold: "#e3c27e",
  frame: "rgba(201,163,90,0.55)",
};

// Headlines and order. The sequence follows a reader from the card to the saved reflection.
export const SHOTS = [
  {
    raw: "01-card",
    eyebrow: "Personal Year 2027",
    title: "Your 2027 Personal Year, right on Today",
  },
  {
    raw: "02-reflection",
    eyebrow: "Reflection",
    title: "Ten questions for the year ahead",
  },
  {
    raw: "03-journal",
    eyebrow: "Journal",
    title: "Your answers, saved as one entry",
  },
  {
    raw: "04-energy",
    eyebrow: "Energy Calendar · Atlas+",
    title: "Each month of 2027, day by day",
  },
  {
    raw: "05-numbers",
    eyebrow: "Numbers",
    title: "Your Personal Year, Month and Day",
  },
  {
    raw: "06-calculator",
    eyebrow: "On the website",
    title: "Try the calculator first, no account needed",
  },
];

const BACKGROUND = pathToFileURL(
  fileURLToPath(
    new URL(
      "../../../../store/google-play/graphics/source/screenshot-background.webp",
      import.meta.url,
    ),
  ),
).href;
const bgX = (i) => `${Math.round((i / (SHOTS.length - 1)) * 100)}%`;

function phonePage({ raw, eyebrow, title }, i) {
  const img = pathToFileURL(path.join(rawDir, `${raw}.png`)).href;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;background:${C.bg1} url('${BACKGROUND}') ${bgX(i)} 50%/auto 100% no-repeat;font-family:'Work Sans',sans-serif}
  .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,22,.85) 0%,rgba(5,8,22,.2) 30%,rgba(5,8,22,.2) 70%,rgba(5,8,22,.6) 100%)}
  .cap{position:absolute;left:90px;right:90px;top:120px;text-align:center}
  .eyebrow{color:${C.gold};font-weight:600;font-size:30px;letter-spacing:.22em;text-transform:uppercase}
  h1{color:${C.ink};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:84px;line-height:1.02;margin-top:22px;text-wrap:balance;text-shadow:0 2px 24px rgba(0,0,0,.6)}
  .phone{position:absolute;left:50%;top:470px;width:812px;transform:translateX(-50%);border-radius:56px;padding:14px;background:#060b1c;border:2px solid ${C.frame};box-shadow:0 30px 90px rgba(0,0,0,.7)}
  .phone img{display:block;width:100%;border-radius:44px}
  </style></head><body>
  <div class="shade"></div>
  <div class="cap"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>
  <div class="phone"><img src="${img}"></div>
  </body></html>`;
}

// Feature graphic concept: the nine numbers on a fine gold arc, the 2027 number (2, the Universal
// Year) marked, and the campaign line. Decorative: it shows no one's result.
function featurePage() {
  const cx = 820;
  const cy = 250;
  const r = 165;
  const marks = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((n, i) => {
      const a = (-90 + i * 40) * (Math.PI / 180);
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      const on = n === 2;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 30 : 24}" fill="${on ? "rgba(227,194,126,.16)" : C.bg1}" stroke="${C.gold}" stroke-width="${on ? 2.5 : 1.2}"/>
      <text x="${x.toFixed(1)}" y="${(y + 11).toFixed(1)}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="${on ? 34 : 28}" fill="${on ? C.gold : C.ink}">${n}</text>`;
    })
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1024px;height:500px;overflow:hidden;position:relative;background:radial-gradient(90% 120% at 80% 50%, ${C.bg2} 0%, ${C.bg1} 65%);font-family:'Work Sans',sans-serif}
  svg{position:absolute;inset:0}
  .text{position:absolute;left:64px;top:50%;transform:translateY(-50%);width:460px}
  .eyebrow{color:${C.gold};font-weight:600;font-size:20px;letter-spacing:.2em;text-transform:uppercase}
  h1{color:${C.ink};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:62px;line-height:1.02;margin-top:18px}
  p{color:#c4c9d8;font-size:21px;font-weight:500;margin-top:18px;line-height:1.4}
  </style></head><body>
  <svg width="1024" height="500" viewBox="0 0 1024 500">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.gold}" stroke-opacity=".35" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 70}" fill="none" stroke="${C.gold}" stroke-opacity=".18" stroke-width="1"/>
    <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="64" fill="${C.ink}">2027</text>
    ${marks}
  </svg>
  <div class="text"><div class="eyebrow">Celestial Atlas</div><h1>Your 2027 Personal Year</h1>
  <p>A theme for reflection, from your birth month and day.</p></div>
  </body></html>`;
}

const htmlDir = path.join(outDir, "..", "html");
fs.mkdirSync(htmlDir, { recursive: true });
async function render(page, name, html) {
  const file = path.join(htmlDir, `${name}.html`);
  fs.writeFileSync(file, html);
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(
    () =>
      [...document.images].filter((i) => !i.complete || !i.naturalWidth).length,
  );
  const fontsOk = await page.evaluate(
    () =>
      document.fonts.check("600 40px 'Cormorant Garamond'") &&
      document.fonts.check("600 20px 'Work Sans'"),
  );
  if (missing || !fontsOk)
    throw new Error(`${name}: images missing ${missing}, fonts ok ${fontsOk}`);
}
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1080, height: 1920 },
  deviceScaleFactor: 1,
});
for (const [i, s] of SHOTS.entries()) {
  await render(page, s.raw, phonePage(s, i));
  await page.screenshot({
    path: path.join(
      outDir,
      `phone-${String(i + 1).padStart(2, "0")}-${s.raw.replace(/^\d+-/, "")}.png`,
    ),
  });
}
await page.setViewportSize({ width: 1024, height: 500 });
await render(page, "feature", featurePage());
await page.screenshot({
  path: path.join(outDir, "feature-graphic-concept.png"),
});
await browser.close();
console.log("done");
