// Photo posts (carousels): a painting from a deck fills the top of each slide, and the words sit below it
// on dark purple. The bottom is left empty for TikTok's caption.
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { FONTS, POSTS, webp } from "./card-video.mjs";

const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
const { chromium } = createRequire("/")("playwright");
const cor = (style) =>
  `@font-face{font-family:Cor;font-weight:700;font-style:${style};src:url(data:font/woff2;base64,${fs.readFileSync(req.resolve(`@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-${style}.woff2`)).toString("base64")}) format('woff2');}`;

const page = (
  dir,
  art,
  at,
  text,
  height = 1420,
  scale = 1,
) => `<!doctype html><style>${FONTS}${cor("normal")}${cor("italic")}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;position:relative;overflow:hidden;background:#0d0620;color:#fbf4e4;font-family:Cor;text-align:center}
.art{position:absolute;inset:0 0 auto;height:${height}px;background:url(${webp(path.join(dir, "art", `${art}.webp`))}) 50% ${at * 100}%/cover;-webkit-mask:linear-gradient(#000 78%,transparent)}
.shade{position:absolute;inset:0;background:linear-gradient(#0d062066 0,#0d062000 220px,#0d062000 660px,#0d0620b8 940px,#0d0620f5 1090px,#0d0620 1240px)}
.text{position:absolute;left:${540 - 390 / scale}px;width:${780 / scale}px;transform:scale(${scale});top:960px;height:620px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-shadow:0 4px 30px #0d0620,0 2px 8px #0d0620}
.label{font:700 32px 'Work Sans';letter-spacing:.18em;text-transform:uppercase;color:#f0c767}
.old{font-size:72px;line-height:1.1;margin:12px 0 40px;white-space:nowrap}
h2{font-size:108px;line-height:1;font-style:italic;color:#fbe3a0;margin-top:10px;text-wrap:balance}
h1{font-size:190px;line-height:.92}h1 i{color:#fbe3a0}h1.end{font-size:116px;line-height:1;white-space:nowrap}h1.end i{font-size:170px}
.name{font:600 28px 'Work Sans';letter-spacing:.04em;color:#cfc3e0;margin-top:40px}
.means{font-size:28px;margin-top:44px}
.plain{font:600 42px/1.35 'Work Sans';margin-top:12px;text-wrap:balance}
h1.cats{font-size:176px}h1.cats i{font-size:148px;white-space:nowrap}
.face{width:150px;height:150px;border-radius:50%;border:5px solid #f0c767;background-size:150%;background-position:49% 30%;margin-bottom:22px;flex:none}
h2.ask{font-size:100px}.goal{font-size:330px;line-height:.8;font-variant-numeric:lining-nums;letter-spacing:-.02em;color:#fbe3a0;margin-top:14px}
.rows{margin-top:26px;width:100%}.rows div{display:flex;align-items:center;gap:36px;text-align:left;padding:20px 0;border-top:2px solid #f0c76755}
.rows b{font:700 84px/1 Cor;font-variant-numeric:lining-nums;color:#fbe3a0;width:220px;flex:none;text-align:right}.rows span{font:600 38px/1.3 'Work Sans';text-wrap:balance}
.sub{font:600 40px/1.4 'Work Sans';margin-top:44px}
.brand{font-size:48px;margin-top:56px}.url{font:700 56px 'Work Sans';margin-top:12px}
</style><div class="art"></div><div class="shade"></div><div class="text">${text}</div>`;

// The words stay in the middle 780 pixels, clear of TikTok's buttons down the right side; scale makes them
// smaller to fit longer lines.
// slides: [file name, painting in the post's art folder, how far down it to look (0 top, 1 bottom), words, height of the painting]
// ink: the dark color behind the words, as six hex digits.
export async function photoPost(post, slides, scale, ink = "#0d0620") {
  const dir = path.join(POSTS, post);
  const browser = await chromium.launch();
  const tab = await browser.newPage({
    viewport: { width: 1080, height: 1920 },
  });
  for (const [i, [name, art, at, text, height]] of slides.entries()) {
    await tab.setContent(
      page(dir, art, at, text, height, scale).replaceAll("#0d0620", ink),
    );
    await tab.evaluate(() => document.fonts.ready);
    const n = String(i + 1).padStart(String(slides.length).length, "0");
    await tab.screenshot({ path: path.join(dir, `slide-${n}-${name}.png`) });
  }
  await browser.close();
}
