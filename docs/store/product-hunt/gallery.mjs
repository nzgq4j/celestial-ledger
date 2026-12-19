// Product Hunt gallery: 1270x760 landscape images rendered at 2x, caption left, phone right.
// Usage: node docs/store/product-hunt/gallery.mjs <raw captures dir> <out dir> <html dir>
// The raw captures come from docs/store/google-play/tools/capture.mjs.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const APP = fileURLToPath(
  new URL("../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");
const [rawDir, outDir, htmlDir] = process.argv.slice(2);
const fontDir = `${APP}node_modules/@fontsource`;
const font = (fam, file, w) =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('${pathToFileURL(path.join(fontDir, file)).href}') format('woff2');}`;
const FONTS = [
  font(
    "Cormorant Garamond",
    "cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2",
    600,
  ),
  font("Work Sans", "work-sans/files/work-sans-latin-500-normal.woff2", 500),
  font("Work Sans", "work-sans/files/work-sans-latin-600-normal.woff2", 600),
].join("");
const BG = new URL(
  "../google-play/graphics/source/screenshot-background.webp",
  import.meta.url,
).href;
const SHOTS = [
  {
    raw: "01-today",
    eyebrow: "Celestial Atlas",
    title: "Your day in three traditions",
    body: "Your Life Path number, Eastern zodiac animal and Sun sign side by side, with a daily reading and a card of the day.",
  },
  {
    raw: "02-energy",
    eyebrow: "Energy Calendar",
    title: "Day, week, month and year at a glance",
    body: "Symbolic themes for reflection, not predictions. Open any day for a fuller reading.",
  },
  {
    raw: "03-intentions",
    eyebrow: "Intentions",
    title: "Set an intention and see what connects",
    body: "See which readings share its themes, connect the ones you choose, and follow it on its own timeline.",
  },
  {
    raw: "04-chart",
    eyebrow: "Birth chart",
    title: "Your chart, calculated precisely on your device",
    body: "Your birth chart wheel with houses and aspects, calculated from astronomical positions, down to the degree.",
  },
  {
    raw: "06-tarot",
    eyebrow: "Tarot",
    title: "Five decks. 78 cards. One question.",
    body: "A free daily draw, and with Atlas+ five illustrated decks and spreads up to the 14-card Grand Spread.",
  },
  {
    raw: "07-report",
    eyebrow: "The Atlas Report",
    title: "Your chart, numbers and cards in one reading",
    body: "With Atlas+, one reading on life and love that brings the three traditions together.",
  },
];
const page = (
  s,
  i,
) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1270px;height:760px;overflow:hidden;position:relative;background:#0a1128 url('${BG}') ${Math.round((i / (SHOTS.length - 1)) * 100)}% 50%/1270px auto no-repeat;font-family:'Work Sans',sans-serif}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,8,22,.92) 0%,rgba(5,8,22,.75) 45%,rgba(5,8,22,.25) 100%)}
.cap{position:absolute;left:96px;top:50%;transform:translateY(-50%);width:600px}
.eyebrow{color:#e3c27e;font-weight:600;font-size:20px;letter-spacing:.22em;text-transform:uppercase}
h1{color:#efe6d2;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:66px;line-height:1.04;margin-top:18px;text-wrap:balance}
p{color:#c4c9d8;font-weight:500;font-size:23px;line-height:1.45;margin-top:22px;max-width:540px}
.phone{position:absolute;right:120px;top:64px;width:400px;border-radius:40px;padding:10px;background:#060b1c;border:2px solid rgba(201,163,90,.55);box-shadow:0 30px 80px rgba(0,0,0,.7)}
.phone img{display:block;width:100%;border-radius:31px}
</style></head><body><div class="shade"></div>
<div class="cap"><div class="eyebrow">${s.eyebrow}</div><h1>${s.title}</h1><p>${s.body}</p></div>
<div class="phone"><img src="${pathToFileURL(path.join(rawDir, s.raw + ".png")).href}"></div></body></html>`;
const browser = await chromium.launch();
const pg = await browser.newPage({
  viewport: { width: 1270, height: 760 },
  deviceScaleFactor: 2,
});
for (const [i, s] of SHOTS.entries()) {
  const f = path.join(htmlDir, `${s.raw}.html`);
  fs.writeFileSync(f, page(s, i));
  await pg.goto(pathToFileURL(f).href, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready);
  const bad = await pg.evaluate(
    () => [...document.images].filter((m) => !m.naturalWidth).length,
  );
  if (bad) throw new Error(s.raw + " image missing");
  await pg.screenshot({
    path: path.join(outDir, `ph-${i + 1}-${s.raw.slice(3)}.png`),
  });
}
await browser.close();
console.log("done");
