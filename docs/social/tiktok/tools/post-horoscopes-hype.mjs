// TikTok slides for the fast-paced horoscope video: fourteen 1080 x 1920 slides.
//   slide-01  hook ("What's your sign?")
//   slide-02 to slide-13  one per sign, with its glyph, constellation, dates and keywords
//   slide-14  daily horoscopes, free at celestialatlas.app
// Sign names, glyphs, dates and keywords are the app's (celestial-atlas/src/engine/atlas.ts,
// SIGNS); constellation figures are the app's (celestial-atlas/src/ui/signArt.ts, CONSTELLATIONS).
// The spoken line for each sign is in LINES and matches the voiceover script in the README.
// Usage: node docs/social/tiktok/tools/post-horoscopes-hype.mjs [--fonts dir]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../posts/horoscopes-hype");
const APP = path.resolve(HERE, "../../../../celestial-atlas/");
const require = createRequire(path.join(APP, "package.json"));
const { chromium } = require("playwright");
const i = process.argv.indexOf("--fonts");
const fontDir =
  i > 0 ? process.argv[i + 1] : path.join(APP, "node_modules/@fontsource");
fs.mkdirSync(OUT, { recursive: true });

// [slug, name, glyph, dates, keywords, element]
const SIGNS = [
  [
    "aries",
    "Aries",
    "♈",
    "Mar 21 – Apr 19",
    "Bold, direct, competitive",
    "fire",
  ],
  [
    "taurus",
    "Taurus",
    "♉",
    "Apr 20 – May 20",
    "Steady, sensual, loyal",
    "earth",
  ],
  [
    "gemini",
    "Gemini",
    "♊",
    "May 21 – Jun 20",
    "Curious, quick, social",
    "air",
  ],
  [
    "cancer",
    "Cancer",
    "♋",
    "Jun 21 – Jul 22",
    "Protective, intuitive, caring",
    "water",
  ],
  ["leo", "Leo", "♌", "Jul 23 – Aug 22", "Warm, expressive, generous", "fire"],
  [
    "virgo",
    "Virgo",
    "♍",
    "Aug 23 – Sep 22",
    "Precise, practical, helpful",
    "earth",
  ],
  [
    "libra",
    "Libra",
    "♎",
    "Sep 23 – Oct 22",
    "Diplomatic, fair, aesthetic",
    "air",
  ],
  [
    "scorpio",
    "Scorpio",
    "♏",
    "Oct 23 – Nov 21",
    "Intense, perceptive, loyal",
    "water",
  ],
  [
    "sagittarius",
    "Sagittarius",
    "♐",
    "Nov 22 – Dec 21",
    "Adventurous, candid, optimistic",
    "fire",
  ],
  [
    "capricorn",
    "Capricorn",
    "♑",
    "Dec 22 – Jan 19",
    "Disciplined, strategic, driven",
    "earth",
  ],
  [
    "aquarius",
    "Aquarius",
    "♒",
    "Jan 20 – Feb 18",
    "Independent, inventive, principled",
    "air",
  ],
  [
    "pisces",
    "Pisces",
    "♓",
    "Feb 19 – Mar 20",
    "Imaginative, empathetic, fluid",
    "water",
  ],
];
const LINES = {
  aries: "Bold and unstoppable!",
  taurus: "Steady and loyal!",
  gemini: "Quick and curious!",
  cancer: "Big heart, total protector!",
  leo: "Warm and born to shine!",
  virgo: "Sharp and practical!",
  libra: "Fair and fabulous!",
  scorpio: "Intense and magnetic!",
  sagittarius: "Adventure, always!",
  capricorn: "Driven and built for the climb!",
  aquarius: "Inventive and one of a kind!",
  pisces: "Dreamy and imaginative!",
};
const ELEMENT = {
  fire: { name: "FIRE", a: "#ffcf4d", b: "#ff5a36", glow: "#ff6a3d" },
  earth: { name: "EARTH", a: "#d8f27a", b: "#3fbf6f", glow: "#3fae6a" },
  air: { name: "AIR", a: "#a6f0ff", b: "#3f9bff", glow: "#3f8cff" },
  water: { name: "WATER", a: "#c9a6ff", b: "#4f6bff", glow: "#6a4fff" },
};
// Constellation figures in a 100 x 82 box, from celestial-atlas/src/ui/signArt.ts.
const CONSTELLATIONS = {
  aries: {
    points: [
      [12, 49],
      [30, 39],
      [51, 35],
      [72, 41],
      [88, 55],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  taurus: {
    points: [
      [12, 17],
      [34, 37],
      [50, 53],
      [66, 37],
      [89, 16],
      [27, 69],
      [73, 69],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [2, 6],
    ],
  },
  gemini: {
    points: [
      [27, 16],
      [29, 40],
      [30, 68],
      [70, 17],
      [68, 41],
      [66, 70],
      [48, 31],
      [49, 58],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 4],
      [4, 5],
      [1, 6],
      [6, 4],
      [2, 7],
      [7, 5],
    ],
  },
  cancer: {
    points: [
      [16, 26],
      [37, 37],
      [51, 51],
      [72, 27],
      [85, 18],
      [70, 68],
      [89, 76],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
    ],
  },
  leo: {
    points: [
      [18, 54],
      [30, 33],
      [49, 23],
      [60, 39],
      [49, 54],
      [67, 66],
      [88, 55],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [4, 0],
    ],
  },
  virgo: {
    points: [
      [10, 30],
      [27, 41],
      [43, 32],
      [56, 49],
      [76, 43],
      [91, 55],
      [61, 71],
      [38, 66],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [6, 7],
      [7, 1],
    ],
  },
  libra: {
    points: [
      [17, 57],
      [35, 35],
      [50, 20],
      [66, 35],
      [84, 57],
      [50, 62],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 5],
      [5, 3],
      [0, 5],
      [5, 4],
    ],
  },
  scorpio: {
    points: [
      [10, 26],
      [24, 36],
      [39, 32],
      [51, 47],
      [65, 54],
      [79, 50],
      [89, 65],
      [78, 76],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
  sagittarius: {
    points: [
      [18, 25],
      [42, 36],
      [67, 22],
      [84, 12],
      [72, 46],
      [51, 59],
      [29, 68],
      [79, 72],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [4, 5],
      [5, 6],
      [4, 7],
      [5, 1],
    ],
  },
  capricorn: {
    points: [
      [12, 33],
      [34, 20],
      [58, 29],
      [83, 20],
      [73, 53],
      [51, 72],
      [28, 59],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
      [2, 5],
    ],
  },
  aquarius: {
    points: [
      [10, 28],
      [27, 18],
      [43, 31],
      [60, 20],
      [78, 33],
      [91, 24],
      [16, 60],
      [34, 49],
      [51, 62],
      [69, 51],
      [88, 63],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [2, 8],
    ],
  },
  pisces: {
    points: [
      [11, 29],
      [24, 18],
      [35, 32],
      [25, 46],
      [48, 49],
      [69, 44],
      [81, 27],
      [91, 39],
      [81, 56],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [2, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 5],
    ],
  },
};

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
const constellation = (slug, w, h, col) => {
  const { points, edges } = CONSTELLATIONS[slug];
  const sx = w / 100,
    sy = h / 82;
  const lines = edges
    .map(
      ([a, b]) =>
        `<line x1="${points[a][0] * sx}" y1="${points[a][1] * sy}" x2="${points[b][0] * sx}" y2="${points[b][1] * sy}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
    )
    .join("");
  const dots = points
    .map(
      ([x, y]) =>
        `<circle cx="${x * sx}" cy="${y * sy}" r="22" fill="#fff" opacity=".18"/><circle cx="${x * sx}" cy="${y * sy}" r="11" fill="#fff"/>`,
    )
    .join("");
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${lines}${dots}</svg>`;
};

const page = (
  body,
  seed,
  glow = "#4a38a0",
  glow2 = "#7a2a6a",
) => `<!doctype html><html><head><style>${FONTS}
  html,body{margin:0}
  body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:'Work Sans',sans-serif;color:#fff;
    background:radial-gradient(75% 42% at 50% 30%, ${glow} 0%, rgba(0,0,0,0) 70%),
      radial-gradient(60% 35% at 85% 100%, ${glow2} 0%, rgba(0,0,0,0) 70%),
      linear-gradient(180deg,#2a1c6e 0%,#1a1240 50%,#0d0a27 100%)}
  .stars{position:absolute;inset:0}
  .frame{position:absolute;left:31px;top:31px;right:31px;bottom:31px;border:3px solid rgba(255,255,255,.22);border-radius:40px}
  .brand{position:absolute;top:84px;width:100%;text-align:center;font-weight:900;font-size:30px;letter-spacing:.42em;
    background:linear-gradient(90deg,#ffc253,#ff9130);-webkit-background-clip:text;color:transparent}
  .pill{position:absolute;top:140px;left:50%;transform:translateX(-50%);border:3px solid #fff;border-radius:999px;
    padding:10px 28px;font-weight:900;font-size:26px;letter-spacing:.24em;color:#fff;white-space:nowrap}
  .grad{background:linear-gradient(90deg,#ffc253,#ff9130);-webkit-background-clip:text;color:transparent}
  .center{position:absolute;left:70px;right:70px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
  .sym{font-family:'Atlas Symbols';font-weight:400}
  .foot{position:absolute;bottom:96px;width:100%;text-align:center;font-weight:900;font-size:40px;letter-spacing:.04em}
</style></head><body>${stars(90, seed)}<div class="frame"></div><div class="brand">CELESTIAL ATLAS</div>${body}</body></html>`;

const ring = SIGNS.map(([, , g], k) => {
  const a = (k / 12) * 2 * Math.PI - Math.PI / 2;
  return `<div class="sym grad" style="position:absolute;left:${540 + Math.cos(a) * 425 - 50}px;top:${960 + Math.sin(a) * 425 - 60}px;width:100px;text-align:center;font-size:96px;line-height:120px">${g}</div>`;
}).join("");

const slides = [
  [
    "slide-01-hook.png",
    page(
      `<div class="pill">DAILY HOROSCOPE</div>${ring}
  <div class="center">
    <div style="font-weight:900;font-size:128px;line-height:.98;letter-spacing:-.02em">WHAT'S<br>YOUR<br><span class="grad">SIGN?</span></div>
  </div>
  <div class="foot grad">Find it fast ↓</div>`,
      3,
      "#6a3fd0",
      "#a0306a",
    ),
  ],
  ...SIGNS.map(([slug, name, glyph, dates, keywords, el], k) => {
    const E = ELEMENT[el];
    const g = `background:linear-gradient(90deg,${E.a},${E.b});-webkit-background-clip:text;color:transparent`;
    const size = name.length > 9 ? 136 : name.length > 7 ? 160 : 190;
    return [
      `slide-${String(k + 2).padStart(2, "0")}-${slug}.png`,
      page(
        `<div class="pill">${E.name} SIGN · ${String(k + 1).padStart(2, "0")}/12</div>
  <div style="position:absolute;top:250px;width:100%;display:flex;justify-content:center">
    <div style="position:relative;width:760px;height:620px;display:flex;align-items:center;justify-content:center">
      <div class="sym" style="position:absolute;font-size:560px;line-height:1;opacity:.16;${g}">${glyph}</div>
      ${constellation(slug, 620, 508, E.a)}
    </div>
  </div>
  <div style="position:absolute;top:930px;left:60px;right:60px;text-align:center">
    <div style="font-weight:900;font-size:${size}px;line-height:1;letter-spacing:-.02em;${g}">${name.toUpperCase()}</div>
    <div style="margin-top:22px;font-weight:700;font-size:44px;letter-spacing:.14em;color:#e8deff">${dates.toUpperCase()}</div>
    <div style="margin-top:58px;font-weight:900;font-size:76px;line-height:1.08;color:#fff">${LINES[slug]}</div>
    <div style="margin-top:56px;display:flex;justify-content:center;gap:18px;flex-wrap:wrap">${keywords
      .split(", ")
      .map(
        (w) =>
          `<span style="border:3px solid ${E.a};color:${E.a};border-radius:999px;padding:10px 26px;font-weight:700;font-size:32px">${w}</span>`,
      )
      .join("")}</div>
  </div>
  <div class="foot grad">celestialatlas.app</div>`,
        11 + k * 7,
        E.glow,
        "#2a1c6e",
      ),
    ];
  }),
  [
    "slide-14-free-daily.png",
    page(
      `<div class="pill">EVERY SIGN · EVERY DAY</div>
  <div class="center">
    <div style="font-weight:900;font-size:96px;line-height:1.02">Your daily<br>horoscope</div>
    <div class="grad" style="font-weight:900;font-size:250px;line-height:1;margin-top:20px;letter-spacing:-.02em">FREE</div>
    <div style="margin-top:50px;font-weight:900;font-size:70px">celestialatlas.app</div>
    <div style="margin-top:28px;font-weight:700;font-size:40px;color:#e8deff">On Google Play and the web</div>
  </div>
  <div class="foot grad">Celestial Atlas</div>`,
      99,
      "#ff7a3d",
      "#6a3fd0",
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
