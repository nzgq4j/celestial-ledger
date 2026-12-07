// Composes the Google Play images from raw app captures.
// Phone screenshots: 1080x1920 PNG (9:16). Feature graphic: 1024x500 PNG.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const APP = fileURLToPath(
  new URL("../../../../celestial-atlas/", import.meta.url),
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

// Deterministic star field.
function stars(n, w, h, seed, color) {
  let x = seed;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: n }, () => {
    const s = r() < 0.15 ? 3 : 2;
    return `<i style="left:${(r() * w).toFixed(0)}px;top:${(r() * h).toFixed(0)}px;width:${s}px;height:${s}px;opacity:${(0.25 + r() * 0.6).toFixed(2)};background:${color}"></i>`;
  }).join("");
}

const DARK = {
  bg1: "#0a1128",
  bg2: "#16234a",
  ink: "#efe6d2",
  gold: "#e3c27e",
  ring: "rgba(201,163,90,0.22)",
  frame: "rgba(201,163,90,0.55)",
  star: "#e3c27e",
};
const LIGHT = {
  bg1: "#f4eee2",
  bg2: "#e6dcc6",
  ink: "#1b2140",
  gold: "#7d5a1c",
  ring: "rgba(125,90,28,0.20)",
  frame: "rgba(125,90,28,0.55)",
  star: "#7d5a1c",
};

export const SHOTS = [
  {
    raw: "01-today",
    eyebrow: "Today",
    title: "A daily reflection for your chart",
  },
  {
    raw: "02-horoscope",
    eyebrow: "Horoscopes",
    title: "Daily, weekly and monthly readings",
  },
  {
    raw: "03-chart",
    eyebrow: "Birth chart",
    title: "Your chart, calculated precisely on your device",
  },
  {
    raw: "04-numbers",
    eyebrow: "Numerology",
    title: "Your core numbers from name and birth date",
  },
  {
    raw: "05-tarot",
    eyebrow: "Tarot",
    title: "Five decks. 78 cards. One question.",
  },
  {
    raw: "06-report",
    eyebrow: "The Atlas Report",
    title: "Your chart, numbers and three cards in one reading",
  },
  {
    raw: "07-journal",
    eyebrow: "Journal",
    title: "Keep the readings that matter to you",
  },
  {
    raw: "08-today-light",
    eyebrow: "Your way",
    title: "Light or dark, in four languages",
    light: true,
  },
];

function phonePage({ raw, eyebrow, title, light }, i) {
  const c = light ? LIGHT : DARK;
  const img = pathToFileURL(path.join(rawDir, `${raw}.png`)).href;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;background:radial-gradient(120% 70% at 50% 0%, ${c.bg2} 0%, ${c.bg1} 60%);font-family:'Work Sans',sans-serif}
  .stars i{position:absolute;border-radius:50%}
  .ring{position:absolute;border:2px solid ${c.ring};border-radius:50%}
  .cap{position:absolute;left:90px;right:90px;top:120px;text-align:center}
  .eyebrow{color:${c.gold};font-weight:600;font-size:30px;letter-spacing:.22em;text-transform:uppercase}
  h1{color:${c.ink};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:84px;line-height:1.02;margin-top:22px;text-wrap:balance}
  .phone{position:absolute;left:50%;top:470px;width:812px;transform:translateX(-50%);border-radius:56px;padding:14px;background:${light ? "#fffaf0" : "#060b1c"};border:2px solid ${c.frame};box-shadow:0 30px 80px rgba(0,0,0,${light ? 0.18 : 0.45})}
  .phone img{display:block;width:100%;border-radius:44px}
  </style></head><body>
  <div class="stars">${stars(90, 1080, 1920, 17 + i * 31, c.star)}</div>
  <div class="ring" style="width:1500px;height:1500px;left:-210px;top:-980px"></div>
  <div class="ring" style="width:1200px;height:1200px;left:420px;top:1300px"></div>
  <div class="cap"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>
  <div class="phone"><img src="${img}"></div>
  </body></html>`;
}

function featurePage() {
  const c = DARK;
  const wheel = pathToFileURL(path.join(rawDir, "wheel.png")).href;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1024px;height:500px;overflow:hidden;position:relative;background:radial-gradient(90% 120% at 80% 50%, ${c.bg2} 0%, ${c.bg1} 65%);font-family:'Work Sans',sans-serif}
  .stars i{position:absolute;border-radius:50%}
  .wheel{position:absolute;right:-150px;top:50%;width:560px;height:560px;transform:translateY(-50%);opacity:.9;
    -webkit-mask-image:radial-gradient(circle, #000 60%, transparent 71%)}
  .wheel img{width:100%;height:100%;display:block}
  .fade{position:absolute;left:0;top:0;bottom:0;width:700px;background:linear-gradient(90deg, #0a1128 0%, #0a1128 62%, rgba(10,17,40,0) 100%)}
  .mark{width:64px;height:64px;border-radius:50%;border:2px solid ${c.gold};display:flex;align-items:center;justify-content:center}
  .mark span{width:16px;height:16px;border-radius:50%;background:${c.gold};box-shadow:0 0 18px rgba(227,194,126,.8)}
  .text{position:absolute;left:72px;top:50%;transform:translateY(-50%);width:500px}
  h1{color:${c.ink};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:76px;line-height:1;margin-top:26px}
  p{color:${c.gold};font-weight:600;font-size:20px;letter-spacing:.2em;text-transform:uppercase;margin-top:18px}
  .sub{color:#c4c9d8;font-size:21px;letter-spacing:0;text-transform:none;font-weight:500;margin-top:14px;line-height:1.4}
  </style></head><body>
  <div class="stars">${stars(70, 1024, 500, 7, c.star)}</div>
  <div class="wheel"><img src="${wheel}"></div><div class="fade"></div>
  <div class="text"><div class="mark"><span></span></div><h1>Celestial Atlas</h1>
  <p>Astrology · Numerology · Tarot</p><p class="sub">A daily space for reflection, calculated from your birth chart.</p></div>
  </body></html>`;
}

const htmlDir = path.join(outDir, "..", "html");
fs.mkdirSync(htmlDir, { recursive: true });
// Pages open from files so their file:// images and fonts are allowed to load.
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
await page.screenshot({ path: path.join(outDir, "feature-graphic.png") });
await browser.close();
console.log("done");
