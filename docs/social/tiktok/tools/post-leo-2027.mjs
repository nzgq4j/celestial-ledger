// TikTok slides for the Leo 2027 deep dive: eleven 1080 x 1920 slides in a gold palette.
// Every date and placement is read from data/sky-2027.json (made by sky-2027.ts with the app's
// engine) and shown in US Eastern time; the script stops if an expected event is missing.
// Usage: node docs/social/tiktok/tools/post-leo-2027.mjs [--fonts dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../posts/leo-2027");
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
const jupVirgo = one(
  SKY.ingresses,
  (e) => e.body === "jupiter" && e.to === "Virgo",
  "Jupiter into Virgo",
);
if (SKY.ingresses.filter((e) => e.body === "jupiter").length !== 1)
  throw new Error("Jupiter changes sign more than once");
const fullMoon = one(
  SKY.lunations,
  (e) => e.type === "Full Moon" && e.moon.endsWith("Leo"),
  "Full Moon in Leo",
);
const marsIn = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.to === "Leo",
  "Mars into Leo",
);
const marsOut = one(
  SKY.ingresses,
  (e) => e.body === "mars" && e.from === "Leo",
  "Mars out of Leo",
);
const jupD = one(
  SKY.stations,
  (e) => e.body === "jupiter" && e.turns === "direct",
  "Jupiter direct",
);
if (!jupD.at.endsWith("Leo")) throw new Error("Jupiter not direct in Leo");
const sunLeo = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Leo",
  "Sun into Leo",
);
const sunVirgo = one(
  SKY.ingresses,
  (e) => e.body === "sun" && e.to === "Virgo",
  "Sun into Virgo",
);
const venIn = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.to === "Leo",
  "Venus into Leo",
);
const venOut = one(
  SKY.ingresses,
  (e) => e.body === "venus" && e.from === "Leo",
  "Venus out of Leo",
);
const eclipse = one(
  SKY.eclipses,
  (e) => e.type === "solar (total)" && e.sun.endsWith("Leo"),
  "total solar eclipse in Leo",
);
const merIn = one(
  SKY.ingresses,
  (e) => e.body === "mercury" && e.to === "Leo",
  "Mercury into Leo",
);
const merOut = one(
  SKY.ingresses,
  (e) => e.body === "mercury" && e.from === "Leo",
  "Mercury out of Leo",
);
const lunarEcl = one(
  SKY.eclipses,
  (e) => e.type.startsWith("lunar") && e.moon.endsWith("Aquarius"),
  "lunar eclipse in Aquarius",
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
const GOLD =
  "background:linear-gradient(90deg,#ffe27a,#ffa53d);-webkit-background-clip:text;color:transparent";
const page = (
  body,
  seed,
  glow = "#d08a2a",
) => `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;color:#fff;
    background:radial-gradient(75% 40% at 50% 27%, ${glow} 0%, rgba(0,0,0,0) 70%),
      radial-gradient(60% 35% at 15% 100%, #7a2f6a 0%, rgba(0,0,0,0) 70%),
      linear-gradient(180deg,#3a1f4a 0%,#24133a 50%,#100a1f 100%)}
  .stars{position:absolute;inset:0}
  .frame{position:absolute;left:31px;top:31px;right:31px;bottom:31px;border:3px solid rgba(255,255,255,.22);border-radius:40px}
  .brand{position:absolute;top:84px;width:100%;text-align:center;font-weight:900;font-size:30px;letter-spacing:.42em;${GOLD}}
  .pill{position:absolute;top:140px;left:50%;transform:translateX(-50%);border:3px solid #fff;border-radius:999px;
    padding:10px 28px;font-weight:900;font-size:26px;letter-spacing:.24em;color:#fff;white-space:nowrap}
  .sym{font-family:'Atlas Symbols';font-weight:400}
  .foot{position:absolute;bottom:96px;width:100%;text-align:center;font-weight:900;font-size:40px;${GOLD}}
</style></head><body>${stars(90, seed)}<div class="frame"></div><div class="brand">CELESTIAL ATLAS</div>${body}</body></html>`;

// Visuals in a 560 x 560 box.
const orb = (inner) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="g" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fff2b0"/><stop offset=".6" stop-color="#ffb547"/><stop offset="1" stop-color="#c0602a"/></radialGradient></defs>
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  <circle cx="280" cy="280" r="200" fill="url(#g)" opacity=".95"/>${inner}</svg>`;
const glyph = (g) =>
  orb(
    `<text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="250" fill="#fff">${g}</text>`,
  );
const moon = (
  full,
  g = "♌",
) => `<svg width="560" height="560" viewBox="0 0 560 560">
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  ${
    full
      ? `<circle cx="280" cy="280" r="200" fill="#f4f6ff"/><circle cx="220" cy="230" r="34" fill="#dfe4f5"/><circle cx="330" cy="320" r="48" fill="#dfe4f5"/><circle cx="250" cy="350" r="22" fill="#dfe4f5"/>`
      : `<circle cx="280" cy="280" r="200" fill="#1a0f24" stroke="#ffc860" stroke-width="10"/>`
  }
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="190" fill="${full ? "#d08a2a" : "#ffc860"}">${g}</text></svg>`;
const lunarArt = `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="l" cx="35%" cy="35%" r="75%"><stop offset="0" stop-color="#f4eadc"/><stop offset=".6" stop-color="#c9906e"/><stop offset="1" stop-color="#7a3a3a"/></radialGradient></defs>
  <circle cx="280" cy="280" r="250" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4" stroke-dasharray="6 14"/>
  <circle cx="280" cy="280" r="200" fill="url(#l)"/>
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="190" fill="#fff">♒</text></svg>`;
const eclipseArt = `<svg width="560" height="560" viewBox="0 0 560 560">
  <defs><radialGradient id="c" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#ffe27a"/><stop offset=".75" stop-color="#ffb547" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></radialGradient></defs>
  <circle cx="280" cy="280" r="270" fill="url(#c)"/><circle cx="280" cy="280" r="160" fill="#140a1a"/>
  <text x="280" y="285" text-anchor="middle" dominant-baseline="central" font-family="Atlas Symbols" font-size="120" fill="#ffe27a">♌</text></svg>`;

const topic = (n, pill, art, date, title, body, seed, glow) =>
  page(
    `<div class="pill">${pill}</div>
  <div style="position:absolute;top:255px;width:100%;display:flex;justify-content:center">${art}</div>
  <div style="position:absolute;top:880px;left:70px;right:70px;text-align:center">
    <div style="font-weight:900;font-size:70px;letter-spacing:.04em;${GOLD}">${date}</div>
    <div style="margin-top:34px;font-weight:900;font-size:96px;line-height:1.02">${title}</div>
    <div style="margin-top:40px;font-weight:700;font-size:44px;line-height:1.3;color:#fff0d8">${body}</div>
  </div>
  <div style="position:absolute;bottom:170px;left:0;right:0;display:flex;justify-content:center;gap:12px">${Array.from({ length: 9 }, (_, k) => `<div style="width:56px;height:10px;border-radius:5px;background:${k < n ? "#ffb547" : "rgba(255,255,255,.2)"}"></div>`).join("")}</div>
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
    <div class="sym" style="font-size:440px;line-height:1;${GOLD}">♌</div>
    <div style="margin-top:40px;font-weight:900;font-size:200px;line-height:.95;letter-spacing:-.02em">LEO</div>
    <div style="font-weight:900;font-size:220px;line-height:.95;letter-spacing:-.02em;${GOLD}">2027</div>
    <div style="margin-top:50px;font-weight:900;font-size:64px">Your year, decoded</div>
  </div>`,
      9,
    ),
  ],
  [
    "slide-02-jupiter-leo.png",
    topic(
      1,
      "JUPITER IN LEO",
      glyph("♃"),
      `UNTIL ${day(jupVirgo.date)}`,
      "Your lucky<br>era!",
      "Jupiter is in your sign.",
      15,
    ),
  ],
  [
    "slide-03-full-moon.png",
    topic(
      2,
      "FULL MOON IN LEO",
      moon(true),
      day(fullMoon.date),
      "Shine from<br>day one",
      "The Moon puts you in the spotlight.",
      21,
      "#c07a40",
    ),
  ],
  [
    "slide-04-mars-leo.png",
    topic(
      3,
      "MARS IN LEO",
      glyph("♂"),
      `${day(marsIn.date)} – ${day(marsOut.date)}`,
      "Unstoppable<br>energy",
      "Mars charges through your sign.",
      27,
      "#d04a3a",
    ),
  ],
  [
    "slide-05-jupiter-direct.png",
    topic(
      4,
      "JUPITER DIRECT",
      glyph("♃"),
      day(jupD.date),
      "Full speed<br>ahead!",
      "Jupiter turns direct in your sign.",
      33,
    ),
  ],
  [
    "slide-06-leo-season.png",
    topic(
      5,
      "LEO SEASON",
      glyph("☉"),
      `${day(sunLeo.date)} – ${day(sunVirgo.date)}`,
      "Birthday<br>season!",
      "The Sun lights up your sign.",
      39,
      "#e0a030",
    ),
  ],
  [
    "slide-07-venus-leo.png",
    topic(
      6,
      "VENUS IN LEO",
      glyph("♀"),
      `${day(venIn.date)} – ${day(venOut.date)}`,
      "Irresistible!",
      "Venus visits your sign.",
      45,
      "#c0508a",
    ),
  ],
  [
    "slide-08-eclipse.png",
    topic(
      7,
      "TOTAL SOLAR ECLIPSE IN LEO",
      eclipseArt,
      day(eclipse.date),
      "Your biggest<br>reset",
      "A total solar eclipse in your sign.",
      51,
      "#e0a030",
    ),
  ],
  [
    "slide-09-mercury-leo.png",
    topic(
      8,
      "MERCURY IN LEO",
      glyph("☿"),
      `${day(merIn.date)} – ${day(merOut.date)}`,
      "Say it<br>loud!",
      "Mercury moves through your sign.",
      57,
    ),
  ],
  [
    "slide-10-lunar-eclipse.png",
    topic(
      9,
      "LUNAR ECLIPSE IN AQUARIUS",
      lunarArt,
      day(lunarEcl.date),
      "Love in the<br>spotlight",
      "An eclipse in your relationship zone.",
      63,
      "#a04a7a",
    ),
  ],
  [
    "slide-11-free-daily.png",
    page(
      `<div class="pill">EVERY DAY IN 2027</div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">
    <div style="font-weight:900;font-size:92px;line-height:1.02">Your daily<br>Leo horoscope</div>
    <div style="font-weight:900;font-size:250px;line-height:1;margin-top:20px;letter-spacing:-.02em;${GOLD}">FREE</div>
    <div style="margin-top:50px;font-weight:900;font-size:70px">celestialatlas.app</div>
    <div style="margin-top:28px;font-weight:700;font-size:40px;color:#fff0d8">On Google Play and the web</div>
  </div>
  <div class="foot">Celestial Atlas</div>`,
      95,
      "#d08a2a",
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
  jupVirgo: day(jupVirgo.date),
  fullMoon: day(fullMoon.date),
  mars: [day(marsIn.date), day(marsOut.date)],
  jupDirect: day(jupD.date),
  season: [day(sunLeo.date), day(sunVirgo.date)],
  venus: [day(venIn.date), day(venOut.date)],
  eclipse: day(eclipse.date),
  mercury: [day(merIn.date), day(merOut.date)],
  lunarEclipse: day(lunarEcl.date),
});
