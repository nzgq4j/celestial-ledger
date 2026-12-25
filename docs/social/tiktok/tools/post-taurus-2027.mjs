// TikTok slides for the Taurus 2027 deep dive: eleven 1080 x 1920 slides in an earth palette.
// Every date and placement is read from data/sky-2027.json (made by sky-2027.ts with the app's
// engine) and shown in US Eastern time; the script stops if an expected event is missing.
// Usage: node docs/social/tiktok/tools/post-taurus-2027.mjs [--fonts dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../posts/taurus-2027");
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const require = createRequire(path.join(APP, "package.json"));
const { chromium } = require("playwright");
const i = process.argv.indexOf("--fonts");
const fontDir =
  i > 0 ? process.argv[i + 1] : path.join(APP, "node_modules/@fontsource");
const SKY = JSON.parse(
  fs.readFileSync(path.join(HERE, "../data/sky-2027.json"), "utf8"),
);

// ---- facts from the engine output -------------------------------------------------------
const TZ = "America/New_York";
const when = (s) => new Date(s.replace(" UTC", "Z").replace(" ", "T"));
const day = (s) =>
  when(s)
    .toLocaleDateString("en-US", {
      timeZone: TZ,
      month: "short",
      day: "numeric",
    })
    .toUpperCase();
const one = (list, pred, what) => {
  const hits = list.filter(pred);
  if (hits.length !== 1)
    throw new Error(`${what}: expected 1 event, found ${hits.length}`);
  return hits[0];
};
// Uranus: in Taurus every July 1 from 2019 to 2025, in Gemini all of 2027.
for (let y = 2019; y <= 2025; y++)
  if (!SKY.before[`${y}-07-01`].uranus.endsWith("Taurus"))
    throw new Error(`Uranus not in Taurus in ${y}`);
if (
  !SKY.jan1.uranus.includes("Gemini") ||
  SKY.ingresses.some((e) => e.body === "uranus")
)
  throw new Error("Uranus not in Gemini all of 2027");
if (SKY.stations.some((e) => e.body === "venus"))
  throw new Error("Venus stations in 2027");
const sunTaurus = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Taurus",
  "Sun into Taurus",
);
const sunGemini = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Gemini",
  "Sun into Gemini",
);
const newMoon = one(
  SKY.lunations,
  (e) => e.type === "New Moon" && e.moon.endsWith("Taurus"),
  "New Moon in Taurus",
);
const venIn = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.to === "Taurus",
  "Venus into Taurus",
);
const venOut = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.from === "Taurus",
  "Venus out of Taurus",
);
const marsIn = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.to === "Virgo" && !e.retrograde,
  "Mars into Virgo",
);
const marsOut = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.from === "Virgo" && !e.retrograde,
  "Mars out of Virgo",
);
if (when(marsOut.date) < when(marsIn.date))
  throw new Error("Mars Virgo dates out of order");
const jupVirgo = one(
  SKY.ingresses,
  (e) => e.body === "jupiter" && e.to === "Virgo",
  "Jupiter into Virgo",
);
if (SKY.ingresses.some((e) => e.body === "jupiter" && e.from === "Virgo"))
  throw new Error("Jupiter leaves Virgo in 2027");
const eclipse = one(
  SKY.eclipses,
  (e) => e.type === "solar (total)" && e.sun.endsWith("Leo"),
  "total solar eclipse in Leo",
);
const fullMoon = one(
  SKY.lunations,
  (e) => e.type === "Full Moon" && e.moon.endsWith("Taurus"),
  "Full Moon in Taurus",
);

// ---- look -------------------------------------------------------------------------------
const font = (fam, file, weight) =>
  `@font-face{font-family:'${fam}';font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, file)).toString("base64")}) format('woff2');}`;
const FONTS = [
  font("Work Sans", "work-sans/files/work-sans-latin-500-normal.woff2", 500),
  font("Work Sans", "work-sans/files/work-sans-latin-700-normal.woff2", 700),
  font("Work Sans", "work-sans/files/work-sans-latin-900-normal.woff2", 900),
  font(
    "Atlas Symbols",
    "noto-sans-symbols/files/noto-sans-symbols-symbols-400-normal.woff2",
    400,
  ),
].join("");
function stars(n, seed) {
  let s = seed,
    out = "";
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < n; k++)
    out += `<circle cx="${(r() * 1080).toFixed(1)}" cy="${(r() * 1920).toFixed(1)}" r="${(1 + r() * 2.4).toFixed(1)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
  return `<svg class="stars" width="1080" height="1920">${out}</svg>`;
}
const EARTH =
  "background:linear-gradient(90deg,#f7e27c,#5fd68a);-webkit-background-clip:text;color:transparent";
const page = (
  body,
  seed,
  glow = "#2fa86a",
) => `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;color:#fff;
    background:radial-gradient(75% 40% at 50% 27%, ${glow} 0%, rgba(0,0,0,0) 70%),
      radial-gradient(60% 35% at 15% 100%, #6b5a1f 0%, rgba(0,0,0,0) 70%),
      linear-gradient(180deg,#123a2c 0%,#0e2622 50%,#0a1014 100%)}
  .stars{position:absolute;inset:0}
  .frame{position:absolute;left:31px;top:31px;right:31px;bottom:31px;border:3px solid rgba(255,255,255,.22);border-radius:40px}
  .brand{position:absolute;top:84px;width:100%;text-align:center;font-weight:900;font-size:30px;letter-spacing:.42em;${EARTH}}
  .pill{position:absolute;top:140px;left:50%;transform:translateX(-50%);border:3px solid #fff;border-radius:999px;
    padding:10px 28px;font-weight:900;font-size:26px;letter-spacing:.24em;color:#fff;white-space:nowrap}
  .sym{font-family:'Atlas Symbols';font-weight:400}
  .foot{position:absolute;bottom:96px;width:100%;text-align:center;font-weight:900;font-size:40px;${EARTH}}
</style></head><body>${stars(90, seed)}<div class="frame"></div><div class="brand">CELESTIAL ATLAS</div>${body}</body></html>`;

// Visuals in a 560 x 560 box.
const orb = (inner) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#d6f58a"/><stop offset=".6" stop-color="#3fbf6f"/><stop offset="1" stop-color="#1d6b52"/></radialGradient></defs>
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  <circle cx="280" cy="280" r="200" fill="url(#g)" opacity=".95"/>${inner}</svg>`;
const glyph = (g) =>
  orb(
    `<text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="250" fill="#fff">${g}</text>`,
  );
const moon = (full) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  ${
    full
      ? `<circle cx="280" cy="280" r="200" fill="#f8f3dc"/><circle cx="220" cy="230" r="34" fill="#e6e0c0"/><circle cx="330" cy="320" r="48" fill="#e6e0c0"/><circle cx="250" cy="350" r="22" fill="#e6e0c0"/>`
      : `<circle cx="280" cy="280" r="200" fill="#0c1a16" stroke="#7fe0a0" stroke-width="10"/>`
  }
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="190" fill="${full ? "#2f9a62" : "#7fe0a0"}">♉</text></svg>`;
const eclipseArt = `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="c" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#f7e27c"/><stop offset=".75" stop-color="#c8d860" stop-opacity=".7"/><stop offset="1" stop-color="#5fd68a" stop-opacity="0"/></radialGradient></defs>
  <circle cx="280" cy="280" r="270" fill="url(#c)"/><circle cx="280" cy="280" r="160" fill="#0a1512"/>
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="120" fill="#f7e27c">♌</text></svg>`;

const topic = (n, pill, art, date, title, body, seed, glow) =>
  page(
    `<div class="pill">${pill}</div>
  <div style="position:absolute;top:255px;width:100%;display:flex;justify-content:center">${art}</div>
  <div style="position:absolute;top:880px;left:70px;right:70px;text-align:center">
    <div style="font-weight:900;font-size:70px;letter-spacing:.04em;${EARTH}">${date}</div>
    <div style="margin-top:34px;font-weight:900;font-size:96px;line-height:1.02">${title}</div>
    <div style="margin-top:40px;font-weight:700;font-size:44px;line-height:1.3;color:#e0f5e6">${body}</div>
  </div>
  <div style="position:absolute;bottom:170px;left:0;right:0;display:flex;justify-content:center;gap:12px">${Array.from({ length: 9 }, (_, k) => `<div style="width:56px;height:10px;border-radius:5px;background:${k < n ? "#5fd68a" : "rgba(255,255,255,.2)"}"></div>`).join("")}</div>
  <div class="foot">celestialatlas.app</div>`,
    seed,
    glow,
  );

const slides = [
  [
    "slide-01-hook.png",
    page(
      `<div class="pill">2027 DEEP DIVE</div>
  <div style="position:absolute;top:300px;width:100%;text-align:center">
    <div class="sym" style="font-size:440px;line-height:1;${EARTH}">♉</div>
    <div style="margin-top:40px;font-weight:900;font-size:180px;line-height:.95;letter-spacing:-.02em">TAURUS</div>
    <div style="font-weight:900;font-size:220px;line-height:.95;letter-spacing:-.02em;${EARTH}">2027</div>
    <div style="margin-top:50px;font-weight:900;font-size:64px">Your year, decoded</div>
  </div>`,
      6,
    ),
  ],
  [
    "slide-02-uranus.png",
    topic(
      1,
      "URANUS IN GEMINI",
      glyph("♅"),
      "ALL YEAR",
      "Calm after<br>the storm",
      "Uranus has left your sign for good.",
      12,
      "#2a8fa8",
    ),
  ],
  [
    "slide-03-venus-direct.png",
    topic(
      2,
      "VENUS DIRECT",
      glyph("♀"),
      "ALL YEAR",
      "Love &amp; money<br>flow smoothly",
      "Your ruler Venus has no retrograde in 2027.",
      18,
      "#c0508a",
    ),
  ],
  [
    "slide-04-taurus-season.png",
    topic(
      3,
      "TAURUS SEASON",
      glyph("☉"),
      `${day(sunTaurus.date)} – ${day(sunGemini.date)}`,
      "Birthday<br>season!",
      "The Sun lights up your sign.",
      24,
      "#c8b040",
    ),
  ],
  [
    "slide-05-new-moon.png",
    topic(
      4,
      "NEW MOON IN TAURUS",
      moon(false),
      day(newMoon.date),
      "Your fresh<br>start",
      "Set your intention for the year ahead.",
      30,
      "#3a6ad0",
    ),
  ],
  [
    "slide-06-venus-taurus.png",
    topic(
      5,
      "VENUS IN TAURUS",
      glyph("♀"),
      `${day(venIn.date)} – ${day(venOut.date)}`,
      "Total<br>glow-up!",
      "Your ruling planet comes home.",
      36,
      "#c0508a",
    ),
  ],
  [
    "slide-07-mars-virgo.png",
    topic(
      6,
      "MARS IN VIRGO",
      glyph("♂"),
      `${day(marsIn.date)} – ${day(marsOut.date)}`,
      "Time to<br>get it done!",
      "Mars in your fellow earth sign Virgo.",
      42,
    ),
  ],
  [
    "slide-08-jupiter-virgo.png",
    topic(
      7,
      "JUPITER INTO VIRGO",
      glyph("♃"),
      `FROM ${day(jupVirgo.date)}`,
      "Luck in your<br>element!",
      "Jupiter moves into fellow earth sign Virgo.",
      48,
      "#c8b040",
    ),
  ],
  [
    "slide-09-eclipse.png",
    topic(
      8,
      "TOTAL SOLAR ECLIPSE IN LEO",
      eclipseArt,
      day(eclipse.date),
      "A fresh start<br>at home",
      "A total solar eclipse in Leo.",
      54,
      "#a8a030",
    ),
  ],
  [
    "slide-10-full-moon.png",
    topic(
      9,
      "FULL MOON IN TAURUS",
      moon(true),
      day(fullMoon.date),
      "Harvest<br>every win",
      "The Moon lights up your sign.",
      60,
    ),
  ],
  [
    "slide-11-free-daily.png",
    page(
      `<div class="pill">EVERY DAY IN 2027</div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
    <div style="font-weight:900;font-size:92px;line-height:1.02">Your daily<br>Taurus horoscope</div>
    <div style="font-weight:900;font-size:250px;line-height:1;margin-top:20px;letter-spacing:-.02em;${EARTH}">FREE</div>
    <div style="margin-top:50px;font-weight:900;font-size:70px">celestialatlas.app</div>
    <div style="margin-top:28px;font-weight:700;font-size:40px;color:#e0f5e6">On Google Play and the web</div>
  </div>
  <div class="foot">Celestial Atlas</div>`,
      98,
      "#2fa86a",
    ),
  ],
];

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [name, html] of slides) {
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, name) });
}
await browser.close();
console.log("done:", OUT, slides.length, "slides");
console.log({
  season: [day(sunTaurus.date), day(sunGemini.date)],
  newMoon: day(newMoon.date),
  venus: [day(venIn.date), day(venOut.date)],
  mars: [day(marsIn.date), day(marsOut.date)],
  jupVirgo: day(jupVirgo.date),
  eclipse: day(eclipse.date),
  fullMoon: day(fullMoon.date),
});
