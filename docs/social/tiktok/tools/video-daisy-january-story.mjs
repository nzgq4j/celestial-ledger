// Daisy's January 2027 story: one moving shot, her voice, the Daisy theme and the two places to find the app.
// Two full-screen pictures cover the two places where the shot jumps (7.4 s and 15.2 s): the chart, the
// numbers and the card as she names them, and the closing screen.
// Post folder: daisy.mp4 (lip-matched shot), voice.mp3 (16 s), music.mp3, sky.json (the sky on January 1),
// art/card.webp and art/back.webp. Writes video.mp4 and cover.png.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { FONTS, FPS, POSTS, webp } from "./lib/card-video.mjs";
import { goldFigure } from "./lib/daily.mjs";
import { CSS, page as canvas } from "./lib/daisy.mjs";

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

// The pictures that cover her: [start, end], with a soft change at each end.
const COVERS = [
  [4.9, 9.2],
  [14.8, TOTAL],
];
const SOFT = 0.2;

// [start, end, big line, small line]
const CARDS = [
  [0.7, 4.75, "Hi, I’m Daisy", "January 2027"],
  [5.0, 6.0, "Your birth chart", "Celestial Atlas"],
  [6.0, 6.74, "Your numbers", "Celestial Atlas"],
  [6.74, 8.08, "A tarot card every day", "Celestial Atlas"],
  [8.08, 9.1, "All in one place", "Celestial Atlas"],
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
.b{font:700 ${big.length > 20 ? 98 : 116}px/1.02 Cor;color:#fffaf0;text-shadow:0 4px 26px rgba(0,0,0,.6)}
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

// The covering pictures, drawn with the same chart, numbers and card as the daily videos.
const data = {
  SKY: JSON.parse(fs.readFileSync(path.join(DIR, "sky.json"), "utf8")),
  Q: {},
  ART: {
    card: webp(path.join(DIR, "art/card.webp")),
    back: webp(path.join(DIR, "art/back.webp")),
    ...Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [`n${i + 1}`, goldFigure(i + 1)]),
    ),
  },
};
await page.setContent(`<!doctype html><style>${CSS}</style><canvas id="c" width="1080" height="1920"></canvas>
<p><span style="font:20px Sym">\u2648\u2609</span><span style="font:700 20px Cor">a</span></p>
<script>${Object.entries(data)
  .map(([k, v]) => `const ${k}=${JSON.stringify(v)};`)
  .join(
    "",
  )}(${String(canvas).replace("__FILM__", () => `(${film})()`)})()</script>`);
await page.evaluate(() => Promise.all([document.fonts.ready, window.ready]));
for (const [i, [s, e]] of COVERS.entries())
  for (let n = 0; n < Math.round((e - s) * FPS); n++) {
    const url = await page.evaluate((t) => window.picture(t), s + n / FPS);
    fs.writeFileSync(
      path.join(tmp, `cover${i}-${String(n).padStart(4, "0")}.jpg`),
      Buffer.from(url.split(",")[1], "base64"),
    );
  }
await browser.close();

const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a]);
const stills = [[], ...CARDS].flatMap((_, i) => [
  ...["-loop", "1", "-framerate", "30", "-t", String(TOTAL)],
  ...["-i", path.join(tmp, `${i}.png`)],
]);
const FADE = (s) => (s > 5 && s < 9 ? 0.12 : 0.25);
const first = 3 + CARDS.length + 1;
let graph = `[0:v]fps=30,scale=1080:1920,setsar=1,tpad=stop_mode=clone:stop_duration=1[v0];[3:v]format=rgba,fade=in:st=0.5:d=0.5:alpha=1[sh];[v0][sh]overlay=0:0[u0];`;
COVERS.forEach(([s, e], i) => {
  const leave =
    e < TOTAL ? `,fade=out:st=${e - s - SOFT}:d=${SOFT}:alpha=1` : "";
  graph += `[${first + i}:v]format=rgba,fade=in:st=0:d=${SOFT}:alpha=1${leave},setpts=PTS+${s}/TB[k${i}];[u${i}][k${i}]overlay=0:0:eof_action=${e < TOTAL ? "pass" : "repeat"}[${i + 1 < COVERS.length ? `u${i + 1}` : "b0"}];`;
});
CARDS.forEach(([s, e], i) => {
  graph += `[${i + 4}:v]format=rgba,fade=in:st=${s}:d=${FADE(s)}:alpha=1,fade=out:st=${e - FADE(s)}:d=${FADE(s)}:alpha=1[c${i}];[b${i}][c${i}]overlay=0:'18*pow(1-min(max((t-${s})/0.4,0),1),3)':enable='between(t,${s},${e})'[b${i + 1}];`;
});
// the theme sits under her voice and lifts for the last second and a half
graph += `[1:a]aresample=48000,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,apad,atrim=0:${TOTAL}[vo];[2:a]aresample=48000,atrim=0:${TOTAL},volume='if(lt(t,14.6),0.13,0.13+0.14*min((t-14.6)/0.5,1))':eval=frame,afade=in:d=0.3,afade=out:st=${TOTAL - 0.9}:d=0.9[mu];[vo][mu]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]`;
ff(
  ...["-i", path.join(DIR, "daisy.mp4"), "-i", path.join(DIR, "voice.mp3")],
  ...["-i", path.join(DIR, "music.mp3"), ...stills],
  ...COVERS.flatMap((_, i) => [
    ...["-framerate", String(FPS)],
    ...["-i", path.join(tmp, `cover${i}-%04d.jpg`)],
  ]),
  ...["-filter_complex", graph, "-map", `[b${CARDS.length}]`, "-map", "[a]"],
  ...["-t", String(TOTAL), "-r", "30", "-c:v", "libx264", "-preset", "medium"],
  ...["-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"],
  ...["-movflags", "+faststart", path.join(DIR, "video.mp4")],
);
// the cover is Daisy herself, smiling at the end of the shot
ff(
  ...["-ss", "15.85", "-i", path.join(DIR, "daisy.mp4")],
  ...["-i", path.join(tmp, "0.png")],
  ...["-i", path.join(tmp, `${CARDS.length}.png`)],
  ...["-filter_complex", "[0][1]overlay[a];[a][2]overlay"],
  ...["-frames:v", "1", path.join(DIR, "cover.png")],
);
fs.rmSync(tmp, { recursive: true });

/* global ART */
function film() {
  const pics = Object.fromEntries(
    Object.entries(ART).map(([k, src]) => {
      const i = new Image();
      i.src = src;
      return [k, i];
    }),
  );
  window.ready = Promise.all(Object.values(pics).map((i) => i.decode()));
  const CY = 640,
    R = 455,
    TOP = 270 + SKY.asc;
  const figure = (n, x, y, w, z) =>
    at2(x, y, z, () => g.drawImage(pics[`n${n}`], -w / 2, -w / 2, w, w));
  // The card: its back turns over to show the face. turn runs 0 to 1.
  function card(y, h, turn) {
    const i = turn > 0.5 ? pics.card : pics.back,
      w = (h * pics.card.width) / pics.card.height;
    g.save();
    g.translate(540, y);
    g.scale(Math.max(0.02, Math.abs(Math.cos(turn * Math.PI))), 1);
    g.shadowColor = "rgba(233,196,106,.5)";
    g.shadowBlur = 60;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, h * 0.03);
    g.fillStyle = INK;
    g.fill();
    g.shadowBlur = 0;
    g.clip();
    g.drawImage(i, -w / 2, -h / 2, w, h);
    g.restore();
  }
  const sky = (t, s, more) =>
    wheel(at(12), 540, CY, R, TOP + (t - s) * 5, more);

  window.picture = (t) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    back(t);
    if (t < 6) sky(t, 4.9, { show: p(t, 4.95, 0.8) });
    else if (t < 6.74) {
      arc(540, CY, 345, 3, GOLD, 0.5);
      for (let n = 1; n <= 9; n++) {
        const a = ((n - 1) / 9) * TAU - TAU / 4;
        figure(
          n,
          540 + Math.cos(a) * 345,
          CY + Math.sin(a) * 345,
          300,
          pop(t, 5.9 + n * 0.045),
        );
      }
      spark(540, CY, 120 * out(p(t, 6, 0.5)), 0.9);
    } else if (t < 8.08)
      card(CY, mix(880, 930, p(t, 6.74, 1.34)), ease(p(t, 6.78, 0.42)));
    else if (t < 10) {
      sky(t, 8.08);
      card(CY, 400 * (0.8 + 0.2 * out(p(t, 8.08, 0.3))), 1);
      for (let n = 1; n <= 9; n++)
        figure(n, 540 + (n - 5) * 92, 1172, 150, pop(t, 8.1 + n * 0.03));
    } else {
      sky(t, 14.8);
      card(CY, mix(400, 425, p(t, 14.8, 1.2)), 1);
    }
    return g.canvas.toDataURL("image/jpeg", 0.95);
  };
  return {};
}
