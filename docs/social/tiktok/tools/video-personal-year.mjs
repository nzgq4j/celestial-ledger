// TikTok video for the 2027 Personal Year campaign, made from the photo-post slides
// (docs/social/tiktok/posts/personal-year-2027, built by post-personal-year.mjs).
// Each slide gets a slow zoom; slides cross-fade. 1080 x 1920, 30 fps, H.264, no audio
// (add a sound in TikTok). Output: docs/social/tiktok/posts/personal-year-2027/video.mp4
// Usage: node docs/social/tiktok/tools/video-personal-year.mjs   (needs ffmpeg)
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../posts/personal-year-2027",
);
const FPS = 30,
  FADE = 0.4;
// [file, seconds on screen]
const SHOTS = [
  ["slide-01-hook.png", 3.2],
  ["slide-02-how-it-works.png", 6.5],
  ...Array.from({ length: 9 }, (_, i) => [
    `slide-${String(i + 3).padStart(2, "0")}-personal-year-${i + 1}.png`,
    1.9,
  ]),
  ["slide-12-find-yours.png", 4.5],
];
for (const [f] of SHOTS)
  if (!fs.existsSync(path.join(DIR, f))) throw new Error(`missing ${f}`);

const args = ["-y", "-loglevel", "error"];
for (const [f, s] of SHOTS)
  args.push(
    "-loop",
    "1",
    "-t",
    String(s),
    "-framerate",
    String(FPS),
    "-i",
    path.join(DIR, f),
  );

// Zoom from 100% to about 104% across each shot (upscaled first so the motion stays smooth).
const parts = SHOTS.map(([, s], i) => {
  const n = Math.round(s * FPS);
  return `[${i}:v]scale=2160:3840,zoompan=z='1+0.04*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},format=yuv420p,setsar=1[v${i}]`;
});
let last = "v0",
  t = SHOTS[0][1];
for (let i = 1; i < SHOTS.length; i++) {
  const out = `x${i}`;
  parts.push(
    `[${last}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${(t - FADE).toFixed(3)}[${out}]`,
  );
  t += SHOTS[i][1] - FADE;
  last = out;
}
args.push(
  "-filter_complex",
  parts.join(";"),
  "-map",
  `[${last}]`,
  "-r",
  String(FPS),
  "-c:v",
  "libx264",
  "-preset",
  "medium",
  "-crf",
  "18",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  path.join(DIR, "video.mp4"),
);
execFileSync("ffmpeg", args, { stdio: "inherit" });
console.log(`done: ${path.join(DIR, "video.mp4")} (${t.toFixed(1)} s)`);
