// "Ask This Instead", a photo post (carousel): questions people ask the cards, and a better one for each,
// over the Traditional deck's paintings.
// Usage: node docs/social/tiktok/tools/post-ask-this-instead.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { FONTS, POSTS, webp } from "./lib/card-video.mjs";

const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
const { chromium } = createRequire("/")("playwright");
const DIR = path.join(POSTS, "ask-this-instead");
const cor = (style) =>
  `@font-face{font-family:Cor;font-weight:700;font-style:${style};src:url(data:font/woff2;base64,${fs.readFileSync(req.resolve(`@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-${style}.woff2`)).toString("base64")}) format('woff2');}`;

// [file, painting, how far down the painting to look (0 top, 1 bottom), text]
const ask = (name, old, better) =>
  `<p class="label">Instead of</p><p class="old">${old}</p><p class="label">Ask</p><h2>${better}</h2><p class="name">${name}</p>`;
const SLIDES = [
  [
    "cover",
    "major-2",
    0,
    `<h1>Ask this<br><i>instead.</i></h1><p class="sub">Six questions everyone asks the cards,<br>and what to ask</p>`,
  ],
  [
    "miss-me",
    "cups-4",
    0.3,
    ask(
      "Five of Cups",
      "Do they miss me?",
      "What do I miss about who I was with them?",
    ),
  ],
  [
    "text-them",
    "swords-8",
    0.4,
    ask(
      "Nine of Swords",
      "Should I text them?",
      "What am I hoping they\u2019d text back?",
    ),
  ],
  [
    "friend",
    "cups-2",
    0.1,
    ask(
      "Three of Cups",
      "Is my friend mad at me?",
      "What haven\u2019t we talked about?",
    ),
  ],
  [
    "job",
    "major-1",
    0,
    ask(
      "The Magician",
      "Will I get the job?",
      "What do I want them to know about me?",
    ),
  ],
  [
    "money",
    "pentacles-3",
    0,
    ask(
      "Four of Pentacles",
      "Will I ever have enough money?",
      "What would \u201Cenough\u201D look like this month?",
    ),
  ],
  [
    "move",
    "major-0",
    0.1,
    ask(
      "The Fool",
      "Should I move?",
      "What would I miss<br>about where I live?",
    ),
  ],
  [
    "free-card",
    "major-17",
    0,
    `<h1 class="end">Your card for today<br><i>is free.</i></h1><p class="label brand">Celestial Atlas</p><p class="url">celestialatlas.app</p>`,
  ],
];

const page = (
  art,
  at,
  text,
) => `<!doctype html><style>${FONTS}${cor("normal")}${cor("italic")}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#0d0620;color:#fbf4e4;font-family:Cor;text-align:center}
.art{position:absolute;inset:0 0 auto;height:1420px;background:url(${webp(path.join(DIR, "art", `${art}.webp`))}) 50% ${at * 100}%/cover}
.shade{position:absolute;inset:0;background:linear-gradient(#0d062066 0,#0d062000 220px,#0d062000 660px,#0d0620b8 940px,#0d0620f5 1090px,#0d0620 1240px)}
.text{position:absolute;left:80px;right:80px;top:960px;height:620px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-shadow:0 4px 30px #0d0620,0 2px 8px #0d0620}
.label{font:700 32px 'Work Sans';letter-spacing:.18em;text-transform:uppercase;color:#f0c767}
.old{font-size:72px;line-height:1.1;margin:12px 0 40px;white-space:nowrap}
h2{font-size:108px;line-height:1;font-style:italic;color:#fbe3a0;margin-top:10px;text-wrap:balance}
h1{font-size:190px;line-height:.92}h1 i{color:#fbe3a0}h1.end{font-size:116px;line-height:1;white-space:nowrap}h1.end i{font-size:170px}
.name{font:600 28px 'Work Sans';letter-spacing:.04em;color:#cfc3e0;margin-top:40px}
.sub{font:600 40px/1.4 'Work Sans';margin-top:44px}
.brand{font-size:48px;margin-top:56px}.url{font:700 56px 'Work Sans';margin-top:12px}
</style><div class="art"></div><div class="shade"></div><div class="text">${text}</div>`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, [name, art, at, text]] of SLIDES.entries()) {
  await tab.setContent(page(art, at, text));
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({
    path: path.join(DIR, `slide-${i + 1}-${name}.png`),
  });
}
await browser.close();
