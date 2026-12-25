// TikTok photo post for the 2027 Personal Year campaign: twelve 1080 x 1920 slides.
//   slide-01  hook
//   slide-02  how the number is calculated (example birthday July 28, using the app's rules
//             in celestial-atlas/src/engine/cycles.ts)
//   slide-03 to slide-11  the nine live story cards (/api/og/personal-year, format=story)
//   slide-12  where to find yours
// The intro and closing slides copy the story cards' look (indigo field, gold to orange type).
// Usage: node docs/social/tiktok/tools/post-personal-year.mjs [--fonts dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../posts/personal-year-2027");
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const require = createRequire(path.join(APP, "package.json"));
const { chromium } = require("playwright");
const i = process.argv.indexOf("--fonts");
const fontDir =
  i > 0 ? process.argv[i + 1] : path.join(APP, "node_modules/@fontsource");
const SITE = "https://www.celestialatlas.app";
fs.mkdirSync(OUT, { recursive: true });

// The same reduction as engine/cycles.ts: digits summed until 1 to 9 (no master numbers).
const digits = (n) =>
  String(n)
    .split("")
    .reduce((s, d) => s + +d, 0);
const reduce = (n) => {
  while (n > 9) n = digits(n);
  return n;
};
const M = 7,
  D = 28,
  Y = 2027;
const m = reduce(M),
  d = reduce(D),
  y = reduce(Y),
  total = m + d + y,
  py = reduce(total);
if (py !== 1) throw new Error(`example should give Personal Year 1, got ${py}`);

const font = (fam, file, weight) =>
  `@font-face{font-family:'${fam}';font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, file)).toString("base64")}) format('woff2');}`;
const FONTS = [
  font("Work Sans", "work-sans/files/work-sans-latin-500-normal.woff2", 500),
  font("Work Sans", "work-sans/files/work-sans-latin-700-normal.woff2", 700),
  font("Work Sans", "work-sans/files/work-sans-latin-900-normal.woff2", 900),
  font(
    "Cormorant Garamond",
    "cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2",
    500,
  ),
].join("");

function stars(n, seed) {
  let s = seed,
    out = "";
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < n; k++)
    out += `<circle cx="${(r() * 1080).toFixed(1)}" cy="${(r() * 1920).toFixed(1)}" r="${(1 + r() * 2).toFixed(1)}" fill="#fff" opacity="${(0.2 + r() * 0.5).toFixed(2)}"/>`;
  return `<svg class="stars" width="1080" height="1920">${out}</svg>`;
}
const page = (body, seed) => `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;color:#f3ecff;
    background:radial-gradient(70% 40% at 50% 8%, #4a38a0 0%, rgba(74,56,160,0) 70%),
      radial-gradient(60% 35% at 15% 95%, #4a2a20 0%, rgba(74,42,32,0) 70%),
      linear-gradient(180deg,#2a1c6e 0%,#1a1240 45%,#0d0a27 100%)}
  .stars{position:absolute;inset:0}
  .frame{position:absolute;left:31px;top:31px;right:31px;bottom:31px;border:2px solid #5a46c0;border-radius:40px}
  .brand{position:absolute;top:84px;width:100%;text-align:center;font-weight:900;font-size:30px;letter-spacing:.42em;
    background:linear-gradient(90deg,#ffc253,#ff9130);-webkit-background-clip:text;color:transparent}
  .pill{position:absolute;top:136px;left:50%;transform:translateX(-50%);border:2px solid #6d54d2;background:#3a2a86;border-radius:999px;
    padding:10px 26px;font-weight:700;font-size:24px;letter-spacing:.24em;color:#b9a8ff;white-space:nowrap}
  .grad{background:linear-gradient(90deg,#ffc253,#ff9130);-webkit-background-clip:text;color:transparent}
  .center{position:absolute;left:90px;right:90px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  h1{margin:0;font-weight:900;font-size:104px;line-height:1.02;letter-spacing:-.01em}
  .serif{font-family:'Cormorant Garamond',serif;font-weight:500}
  .foot{position:absolute;bottom:92px;width:100%;text-align:center;font-size:30px;color:#cfc4ee}
  .foot b{display:block;margin-top:8px;color:#fff;font-weight:700;font-size:34px}
</style></head><body>${stars(70, seed)}<div class="frame"></div><div class="brand">CELESTIAL ATLAS</div>${body}</body></html>`;

const slides = [
  // 1. hook
  page(
    `<div class="pill">NUMEROLOGY · 2027</div>
  <div class="center">
    <div style="font-weight:700;font-size:40px;letter-spacing:.2em;color:#b9a8ff">WHAT IS YOUR</div>
    <h1 class="grad" style="font-size:150px;margin-top:26px">2027<br>Personal<br>Year?</h1>
    <p class="serif" style="font-size:58px;line-height:1.25;margin:60px 0 0;color:#fff">One number for the year,<br>from your birth month and day.</p>
    <p style="font-size:34px;margin-top:70px;color:#cfc4ee">Swipe to work out yours →</p>
  </div>`,
    3,
  ),
  // 2. how it is calculated
  page(
    `<div class="pill">HOW IT IS CALCULATED</div>
  <div class="center" style="justify-content:flex-start;top:290px">
    <p style="font-size:36px;color:#cfc4ee;margin:0">Example birthday: <b style="color:#fff">July 28</b></p>
    <div style="margin-top:56px;width:100%;display:flex;flex-direction:column;gap:26px">
      ${[
        ["Birth month", `July = ${M}`, `${m}`],
        ["Birth day", `${D} → 2 + 8 = 10 → 1 + 0`, `${d}`],
        ["The year", `${Y} → 2 + 0 + 2 + 7 = 11 → 1 + 1`, `${y}`],
      ]
        .map(
          ([
            k,
            w,
            v,
          ]) => `<div style="display:flex;align-items:center;justify-content:space-between;background:rgba(58,42,134,.55);border:2px solid #5a46c0;border-radius:28px;padding:26px 36px;text-align:left">
        <div><div style="font-weight:700;font-size:26px;letter-spacing:.18em;color:#b9a8ff;text-transform:uppercase">${k}</div>
        <div style="font-size:36px;margin-top:8px;color:#fff">${w}</div></div>
        <div class="grad" style="font-weight:900;font-size:96px;line-height:1">${v}</div></div>`,
        )
        .join("")}
    </div>
    <div style="margin-top:48px;font-size:44px;color:#fff">Add them: <b>${m} + ${d} + ${y} = ${total}</b> → 1 + 0</div>
    <div style="margin-top:30px;font-weight:700;font-size:36px;letter-spacing:.2em;color:#b9a8ff">PERSONAL YEAR</div>
    <div class="grad" style="font-weight:900;font-size:260px;line-height:1">${py}</div>
    <p class="serif" style="font-size:44px;line-height:1.3;margin:10px 0 0;color:#e8defc">2027 counts as a 2 year (11 reduced to 2),<br>so every result is 1 to 9.</p>
  </div>`,
    5,
  ),
  // 12. where to find yours
  page(
    `<div class="pill">YOUR 2027 PERSONAL YEAR</div>
  <div class="center">
    <h1 class="grad">Find yours</h1>
    <p class="serif" style="font-size:60px;line-height:1.25;margin:44px 0 0;color:#fff">Free calculator at<br>celestialatlas.app</p>
    <p style="font-size:36px;line-height:1.45;margin:56px 0 0;color:#cfc4ee">Your Personal Months and a reflection<br>to save in the Celestial Atlas app.</p>
    <p class="serif" style="font-size:44px;line-height:1.3;margin:90px 0 0;color:#e8defc">A symbolic theme for reflection,<br>not a prediction.</p>
  </div>
  <div class="foot">Celestial Atlas: astrology, numerology and tarot<b>celestialatlas.app</b></div>`,
    9,
  ),
];
const names = [
  "slide-01-hook.png",
  "slide-02-how-it-works.png",
  "slide-12-find-yours.png",
];

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (let k = 0; k < slides.length; k++) {
  await p.setContent(slides[k], { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, names[k]) });
}
await browser.close();

for (let n = 1; n <= 9; n++) {
  const r = await fetch(
    `${SITE}/api/og/personal-year?year=2027&n=${n}&format=story`,
  );
  if (!r.ok) throw new Error(`card ${n}: HTTP ${r.status}`);
  fs.writeFileSync(
    path.join(
      OUT,
      `slide-${String(n + 2).padStart(2, "0")}-personal-year-${n}.png`,
    ),
    Buffer.from(await r.arrayBuffer()),
  );
}
console.log("done:", OUT);
