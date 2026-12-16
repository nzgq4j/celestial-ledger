// Builds the variant images for Play store listing experiments from raw app
// captures (see capture.mjs). Play's API cannot create experiments, so these
// are uploaded by hand in Play Console › Grow users › Store listing experiments.
//
//   node experiments.mjs <rawDir> <outDir>
//
// Output: <outDir>/<variant>/phone-0N-*.png (1080x1920) and
// <outDir>/feature-graphic-*/feature-graphic-1024x500.png.
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";
const APP = fileURLToPath(
  new URL("../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");

const [rawDir, outDir] = process.argv.slice(2);
if (!rawDir || !outDir)
  throw new Error("usage: experiments.mjs <rawDir> <outDir>");
const BACKGROUND = pathToFileURL(
  fileURLToPath(
    new URL("../graphics/source/screenshot-background.webp", import.meta.url),
  ),
).href;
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
const GOLD = "#e3c27e";
const INK = "#efe6d2";

// The current listing's screens and captions (same as compose.mjs).
const CURRENT = {
  today: ["01-today", "Today", "A daily reflection for your chart"],
  horoscope: [
    "02-horoscope",
    "Horoscopes",
    "Daily, weekly and monthly readings",
  ],
  chart: [
    "03-chart",
    "Birth chart",
    "Your chart, calculated precisely on your device",
  ],
  numbers: [
    "04-numbers",
    "Numerology",
    "Your core numbers from name and birth date",
  ],
  tarot: ["05-tarot", "Tarot", "Five decks. 78 cards. One question."],
  report: [
    "06-report",
    "The Atlas Report",
    "Your chart, numbers and three cards in one reading",
  ],
  journal: ["07-journal", "Journal", "Keep the readings that matter to you"],
  badges: ["09-badges", "Badges", "Badges that stay once earned"],
};
const ORDER = [
  "today",
  "horoscope",
  "chart",
  "numbers",
  "tarot",
  "report",
  "journal",
  "badges",
];

// Shorter captions that lead with what the person does or gets.
const BENEFIT = {
  today: "Start each day with a moment of reflection",
  horoscope: "Your sign, every day and every week",
  chart: "Your birth chart, to the degree",
  numbers: "The numbers in your name and birth date",
  tarot: "Ask a question. Draw the cards.",
  report: "Your whole atlas in one reading",
  journal: "Keep what speaks to you",
  badges: "Small marks of time with the sky",
};

const VARIANTS = [
  {
    id: "screenshots-v1-tarot-first",
    layout: "framed",
    order: [
      "tarot",
      "today",
      "horoscope",
      "chart",
      "report",
      "numbers",
      "badges",
      "journal",
    ],
  },
  { id: "screenshots-v2-large-phone", layout: "rising", order: ORDER },
  {
    id: "screenshots-v3-benefit-captions",
    layout: "framed",
    order: ORDER,
    captions: BENEFIT,
  },
];

const bgX = (i, n) => `${Math.round((i / (n - 1)) * 100)}%`;
const shade = (top, bottom) =>
  `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,22,${top}) 0%,rgba(5,8,22,.2) 30%,rgba(5,8,22,.2) 70%,rgba(5,8,22,${bottom}) 100%)"></div>`;

function phonePage(layout, img, eyebrow, title, i, n) {
  const common = `*{box-sizing:border-box;margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#0a1128 url('${BACKGROUND}') ${bgX(i, n)} 50%/auto 100% no-repeat;font-family:'Work Sans',sans-serif}
  .eyebrow{color:${GOLD};font-weight:600;font-size:30px;letter-spacing:.22em;text-transform:uppercase}
  h1{color:${INK};font-family:'Cormorant Garamond',serif;font-weight:600;line-height:1.02;margin-top:22px;text-wrap:balance;text-shadow:0 2px 24px rgba(0,0,0,.6)}`;
  const css =
    layout === "rising"
      ? `.cap{position:absolute;left:80px;right:80px;top:110px;text-align:center} h1{font-size:92px}
  .phone{position:absolute;left:50%;top:520px;width:900px;transform:translateX(-50%);border-radius:64px 64px 0 0;padding:16px 16px 0;background:#060b1c;border:2px solid rgba(201,163,90,.6);border-bottom:0;box-shadow:0 -10px 90px rgba(227,194,126,.18),0 30px 90px rgba(0,0,0,.7)}
  .phone img{display:block;width:100%;border-radius:50px 50px 0 0}`
      : `.cap{position:absolute;left:90px;right:90px;top:120px;text-align:center} h1{font-size:84px}
  .phone{position:absolute;left:50%;top:470px;width:812px;transform:translateX(-50%);border-radius:56px;padding:14px;background:#060b1c;border:2px solid rgba(201,163,90,.55);box-shadow:0 30px 90px rgba(0,0,0,.7)}
  .phone img{display:block;width:100%;border-radius:44px}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}${common}${css}</style></head><body>
  ${layout === "rising" ? shade(0.8, 0) : shade(0.85, 0.6)}
  <div class="cap"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1></div>
  <div class="phone"><img src="${img}"></div></body></html>`;
}

function featurePageArt() {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  *{box-sizing:border-box;margin:0}
  body{width:1024px;height:500px;overflow:hidden;position:relative;background:#0a1128 url('${BACKGROUND}') 100% 50%/700px auto no-repeat;font-family:'Work Sans',sans-serif}
  .fade{position:absolute;inset:0;background:linear-gradient(90deg,#070c1f 0%,#070c1f 42%,rgba(7,12,31,.35) 75%,rgba(7,12,31,.1) 100%)}
  .text{position:absolute;left:72px;top:50%;transform:translateY(-50%);width:520px}
  h1{color:${INK};font-family:'Cormorant Garamond',serif;font-weight:600;font-size:76px;line-height:1}
  p{color:${GOLD};font-weight:600;font-size:20px;letter-spacing:.2em;text-transform:uppercase;margin-top:18px}
  .sub{color:#c4c9d8;font-size:21px;letter-spacing:0;text-transform:none;font-weight:500;margin-top:14px;line-height:1.4}
  </style></head><body><div class="fade"></div>
  <div class="text"><h1>Celestial Atlas</h1><p>Astrology · Numerology · Tarot</p>
  <p class="sub">A daily space for reflection, calculated from your birth chart.</p></div></body></html>`;
}

const htmlDir = path.join(outDir, "_html");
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
  if (missing) throw new Error(`${name}: ${missing} images missing`);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const v of VARIANTS) {
  const dir = path.join(outDir, v.id);
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, key] of v.order.entries()) {
    const [raw, eyebrow, title] = CURRENT[key];
    const img = pathToFileURL(path.join(rawDir, `${raw}.png`)).href;
    const caption = v.captions?.[key] ?? title;
    await render(
      page,
      `${v.id}-${key}`,
      phonePage(v.layout, img, eyebrow, caption, i, v.order.length),
    );
    await page.screenshot({
      path: path.join(
        dir,
        `phone-${String(i + 1).padStart(2, "0")}-${key}.png`,
      ),
    });
  }
}
await page.setViewportSize({ width: 1024, height: 500 });
const fgDir = path.join(outDir, "feature-graphic-v1-background-art");
fs.mkdirSync(fgDir, { recursive: true });
await render(page, "feature-art", featurePageArt());
await page.screenshot({
  path: path.join(fgDir, "feature-graphic-1024x500.png"),
});
await browser.close();
fs.rmSync(htmlDir, { recursive: true });
console.log("done");
