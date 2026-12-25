// TikTok slides for the Scorpio 2027 deep dive: eleven 1080 x 1920 slides in a crimson and violet palette.
// Every date and placement is read from data/sky-2027.json (made by sky-2027.ts with the app's
// engine) and shown in US Eastern time; the script stops if an expected event is missing.
// Usage: node docs/social/tiktok/tools/post-scorpio-2027.mjs [--fonts dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../posts/scorpio-2027");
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
if (!SKY.jan1.jupiter.includes("Leo"))
  throw new Error("Jupiter not in Leo on Jan 1");
const jupOut = one(
  SKY.ingresses,
  (e) => e.body === "jupiter" && e.from === "Leo",
  "Jupiter out of Leo",
);
const fulls = SKY.lunations.filter(
  (e) => e.type === "Full Moon" && e.moon.endsWith("Scorpio"),
);
if (fulls.length !== 2)
  throw new Error(`Full Moons in Scorpio: expected 2, found ${fulls.length}`);
const [fullA, fullB] = fulls;
const eclipse = one(
  SKY.eclipses,
  (e) => e.type === "solar (total)" && e.sun.endsWith("Leo"),
  "total solar eclipse in Leo",
);
const marsIn = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.to === "Scorpio",
  "Mars into Scorpio",
);
const marsOut = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.from === "Scorpio",
  "Mars out of Scorpio",
);
const venIn = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.to === "Scorpio",
  "Venus into Scorpio",
);
const venOut = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.from === "Scorpio" && e.date > venIn.date,
  "Venus out of Scorpio",
);
const sunScorpio = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Scorpio",
  "Sun into Scorpio",
);
const sunSag = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Sagittarius",
  "Sun into Sagittarius",
);
const newMoon = one(
  SKY.lunations,
  (e) => e.type === "New Moon" && e.moon.endsWith("Scorpio"),
  "New Moon in Scorpio",
);
const taurusFull = one(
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
const EMBER =
  "background:linear-gradient(90deg,#ff8a8a,#c8a0ff);-webkit-background-clip:text;color:transparent";
const page = (
  body,
  seed,
  glow = "#a0304a",
) => `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;color:#fff;
    background:radial-gradient(75% 40% at 50% 27%, ${glow} 0%, rgba(0,0,0,0) 70%),
      radial-gradient(60% 35% at 15% 100%, #5a2a8a 0%, rgba(0,0,0,0) 70%),
      linear-gradient(180deg,#2e1420 0%,#1e0e18 50%,#0c060a 100%)}
  .stars{position:absolute;inset:0}
  .frame{position:absolute;left:31px;top:31px;right:31px;bottom:31px;border:3px solid rgba(255,255,255,.22);border-radius:40px}
  .brand{position:absolute;top:84px;width:100%;text-align:center;font-weight:900;font-size:30px;letter-spacing:.42em;${EMBER}}
  .pill{position:absolute;top:140px;left:50%;transform:translateX(-50%);border:3px solid #fff;border-radius:999px;
    padding:10px 28px;font-weight:900;font-size:26px;letter-spacing:.24em;color:#fff;white-space:nowrap}
  .sym{font-family:'Atlas Symbols';font-weight:400}
  .foot{position:absolute;bottom:96px;width:100%;text-align:center;font-weight:900;font-size:40px;${EMBER}}
</style></head><body>${stars(90, seed)}<div class="frame"></div><div class="brand">CELESTIAL ATLAS</div>${body}</body></html>`;

// Visuals in a 560 x 560 box.
const orb = (inner) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#ffe8ec"/><stop offset=".6" stop-color="#ff8a8a"/><stop offset="1" stop-color="#7a2a4a"/></radialGradient></defs>
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  <circle cx="280" cy="280" r="200" fill="url(#g)" opacity=".95"/>${inner}</svg>`;
const glyph = (g) =>
  orb(
    `<text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="250" fill="#fff">${g}</text>`,
  );
const moon = (
  full,
  g = "♏",
) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  ${
    full
      ? `<circle cx="280" cy="280" r="200" fill="#f4f6ff"/><circle cx="220" cy="230" r="34" fill="#dfe4f5"/><circle cx="330" cy="320" r="48" fill="#dfe4f5"/><circle cx="250" cy="350" r="22" fill="#dfe4f5"/>`
      : `<circle cx="280" cy="280" r="200" fill="#1e0a14" stroke="#e0c8ff" stroke-width="10"/>`
  }
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="190" fill="${full ? "#a0304a" : "#e0c8ff"}">${g}</text></svg>`;
const eclipseArt = `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="c" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#ffe27a"/><stop offset=".75" stop-color="#ffb547" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></radialGradient></defs>
  <circle cx="280" cy="280" r="270" fill="url(#c)"/><circle cx="280" cy="280" r="160" fill="#0c060a"/>
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="120" fill="#ffe27a">♌</text></svg>`;

const topic = (n, pill, art, date, title, body, seed, glow) =>
  page(
    `<div class="pill">${pill}</div>
  <div style="position:absolute;top:255px;width:100%;display:flex;justify-content:center">${art}</div>
  <div style="position:absolute;top:880px;left:70px;right:70px;text-align:center">
    <div style="font-weight:900;font-size:70px;letter-spacing:.04em;${EMBER}">${date}</div>
    <div style="margin-top:34px;font-weight:900;font-size:96px;line-height:1.02">${title}</div>
    <div style="margin-top:40px;font-weight:700;font-size:44px;line-height:1.3;color:#f6e8ee">${body}</div>
  </div>
  <div style="position:absolute;bottom:170px;left:0;right:0;display:flex;justify-content:center;gap:12px">${Array.from({ length: 9 }, (_, k) => `<div style="width:56px;height:10px;border-radius:5px;background:${k < n ? "#ff8a8a" : "rgba(255,255,255,.2)"}"></div>`).join("")}</div>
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
    <div class="sym" style="font-size:440px;line-height:1;${EMBER}">♏</div>
    <div style="margin-top:40px;font-weight:900;font-size:200px;line-height:.95;letter-spacing:-.02em">SCORPIO</div>
    <div style="font-weight:900;font-size:220px;line-height:.95;letter-spacing:-.02em;${EMBER}">2027</div>
    <div style="margin-top:50px;font-weight:900;font-size:64px">Your year, decoded</div>
  </div>`,
      10,
    ),
  ],
  [
    "slide-02-jupiter-leo.png",
    topic(
      1,
      "JUPITER IN LEO",
      glyph("♃"),
      `UNTIL ${day(jupOut.date)}`,
      "Career<br>glow-up",
      "Jupiter lights up your career zone.",
      16,
      "#c8a040",
    ),
  ],
  [
    "slide-03-full-moon-april.png",
    topic(
      2,
      "FULL MOON IN SCORPIO",
      moon(true),
      day(fullA.date),
      "Time to<br>shine",
      "The Full Moon lights up your sign.",
      22,
      "#5a7ac0",
    ),
  ],
  [
    "slide-04-full-moon-may.png",
    topic(
      3,
      "FULL MOON IN SCORPIO",
      moon(true),
      day(fullB.date),
      "Double the<br>magic!",
      "Another Full Moon in your sign.",
      28,
      "#7a5ac0",
    ),
  ],
  [
    "slide-05-eclipse.png",
    topic(
      4,
      "TOTAL SOLAR ECLIPSE IN LEO",
      eclipseArt,
      day(eclipse.date),
      "Big<br>moves",
      "An eclipse in your career zone.",
      34,
      "#c08a3a",
    ),
  ],
  [
    "slide-06-mars-scorpio.png",
    topic(
      5,
      "MARS IN SCORPIO",
      glyph("♂"),
      `${day(marsIn.date)} – ${day(marsOut.date)}`,
      "Unstoppable",
      "Your ruler Mars charges through your sign.",
      40,
      "#c05a4a",
    ),
  ],
  [
    "slide-07-venus-scorpio.png",
    topic(
      6,
      "VENUS IN SCORPIO",
      glyph("♀"),
      `${day(venIn.date)} – ${day(venOut.date)}`,
      "Magnetic",
      "Venus visits your sign.",
      46,
      "#c0508a",
    ),
  ],
  [
    "slide-08-scorpio-season.png",
    topic(
      7,
      "SCORPIO SEASON",
      glyph("☉"),
      `${day(sunScorpio.date)} – ${day(sunSag.date)}`,
      "Birthday<br>season!",
      "The Sun lights up your sign.",
      52,
      "#c8b040",
    ),
  ],
  [
    "slide-09-new-moon.png",
    topic(
      8,
      "NEW MOON IN SCORPIO",
      moon(false),
      day(newMoon.date),
      "Your fresh<br>start",
      "Set your intention for the year ahead.",
      58,
      "#4a5ad0",
    ),
  ],
  [
    "slide-10-full-moon-taurus.png",
    topic(
      9,
      "FULL MOON IN TAURUS",
      moon(true, "♉"),
      day(taurusFull.date),
      "Love in<br>focus",
      "The Moon lights up your relationship zone.",
      64,
      "#5a7ac0",
    ),
  ],
  [
    "slide-11-free-daily.png",
    page(
      `<div class="pill">EVERY DAY IN 2027</div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
    <div style="font-weight:900;font-size:92px;line-height:1.02">Your daily<br>Scorpio horoscope</div>
    <div style="font-weight:900;font-size:250px;line-height:1;margin-top:20px;letter-spacing:-.02em;${EMBER}">FREE</div>
    <div style="margin-top:50px;font-weight:900;font-size:70px">celestialatlas.app</div>
    <div style="margin-top:28px;font-weight:700;font-size:40px;color:#f6e8ee">On Google Play and the web</div>
  </div>
  <div class="foot">Celestial Atlas</div>`,
      94,
      "#a0304a",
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
  jupiterUntil: day(jupOut.date),
  fullMoons: [day(fullA.date), day(fullB.date)],
  eclipse: day(eclipse.date),
  mars: [day(marsIn.date), day(marsOut.date)],
  venus: [day(venIn.date), day(venOut.date)],
  season: [day(sunScorpio.date), day(sunSag.date)],
  newMoon: day(newMoon.date),
  taurusFull: day(taurusFull.date),
});
