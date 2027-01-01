// Daisy's January 2027 story: one moving shot, her voice, the Daisy theme and the two places to find the app.
// Post folder: daisy.mp4 (lip-matched shot), voice.mp3 (16 s), music.mp3. Writes video.mp4 and cover.png.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { FONTS, POSTS } from "./lib/card-video.mjs";

const DIR = path.join(POSTS, "daisy-january-story");
const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
const { chromium } = req("playwright");
const TOTAL = 16;
const serif = fs
  .readFileSync(
    req.resolve(
      "@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
    ),
  )
  .toString("base64");

// [start, end, big line, small line]
const CARDS = [
  [0.7, 4.75, "Hi, I’m Daisy", "January 2027"],
  [4.95, 9.05, "Your chart. Your numbers.<br>Your daily card.", "Celestial Atlas"],
  [9.3, 11.5, "celestialatlas.app", "On the web"],
  [11.65, 13.35, "Google Play", "Get the app on"],
  [13.5, TOTAL + 1, "celestialatlas.app", "On the web and on Google Play"],
];
const html = (big, small) => `<!doctype html><style>${FONTS}
@font-face{font-family:Cor;font-weight:700;src:url(data:font/woff2;base64,${serif}) format('woff2')}
html,body{margin:0;background:transparent}body{width:1080px;height:1920px;position:relative}
.s{position:absolute;left:0;right:0;bottom:0;height:840px;background:linear-gradient(transparent,rgba(8,14,11,.74) 26%,rgba(8,14,11,.78) 55%,rgba(8,14,11,.6))}
.t{position:absolute;left:70px;right:70px;top:1215px;height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.a{font:700 38px 'Work Sans';letter-spacing:.06em;color:#e9c46a;margin-bottom:14px}
.b{font:700 ${big.includes("<br>") ? 88 : 116}px/1.02 Cor;color:#fffaf0;text-shadow:0 4px 26px rgba(0,0,0,.6)}
.r{width:150px;height:3px;background:#e9c46a;margin-top:28px;border-radius:2px}</style>
${big ? `<div class="t"><div class="a">${small}</div><div class="b">${big}</div><div class="r"></div></div>` : '<div class="s"></div>'}`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "story-"));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, c] of [[], ...CARDS].entries()) {
  await page.setContent(html(c[2] ?? "", c[3] ?? ""));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(tmp, `${i}.png`),
    omitBackground: true,
  });
}
await browser.close();

const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a]);
const stills = [[], ...CARDS].flatMap((_, i) => [
  ...["-loop", "1", "-framerate", "30", "-t", String(TOTAL)],
  ...["-i", path.join(tmp, `${i}.png`)],
]);
let graph = `[0:v]fps=30,scale=1080:1920,setsar=1,tpad=stop_mode=clone:stop_duration=1[v0];[3:v]format=rgba,fade=in:st=0.5:d=0.5:alpha=1[sh];[v0][sh]overlay=0:0[b0];`;
CARDS.forEach(([s, e], i) => {
  graph += `[${i + 4}:v]format=rgba,fade=in:st=${s}:d=0.3:alpha=1,fade=out:st=${e - 0.25}:d=0.25:alpha=1[c${i}];[b${i}][c${i}]overlay=0:'18*pow(1-min(max((t-${s})/0.4,0),1),3)':enable='between(t,${s},${e})'[b${i + 1}];`;
});
// the theme sits under her voice and lifts for the last second and a half
graph += `[1:a]aresample=48000,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,apad,atrim=0:${TOTAL}[vo];[2:a]aresample=48000,atrim=0:${TOTAL},volume='if(lt(t,14.6),0.13,0.13+0.14*min((t-14.6)/0.5,1))':eval=frame,afade=in:d=0.3,afade=out:st=${TOTAL - 0.9}:d=0.9[mu];[vo][mu]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]`;
ff(
  ...["-i", path.join(DIR, "daisy.mp4"), "-i", path.join(DIR, "voice.mp3")],
  ...["-i", path.join(DIR, "music.mp3"), ...stills],
  ...["-filter_complex", graph, "-map", `[b${CARDS.length}]`, "-map", "[a]"],
  ...["-t", String(TOTAL), "-r", "30", "-c:v", "libx264", "-preset", "medium"],
  ...["-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"],
  ...["-movflags", "+faststart", path.join(DIR, "video.mp4")],
);
ff(
  ...["-ss", "15.3", "-i", path.join(DIR, "video.mp4"), "-frames:v", "1"],
  path.join(DIR, "cover.png"),
);
fs.rmSync(tmp, { recursive: true });
