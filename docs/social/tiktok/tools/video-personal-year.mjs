// TikTok video for the 2027 Personal Year campaign, made from the photo-post slides
// (docs/social/tiktok/posts/personal-year-2027, built by post-personal-year.mjs).
// Each slide gets a slow zoom; slides cross-fade. 1080 x 1920, 30 fps, H.264.
// With voiceover.mp3 in the post folder, each slide starts at its cue in the narration (CUES,
// seconds, from the voiceover's word timings) and the audio is mixed in as AAC; the video ends
// 1.3 s after the narration. Without it, the fixed timings in SHOTS are used and there is no audio.
// With music.mp3 as well, the music plays under the voice: voice normalised to -15 LUFS, music to
// -23 LUFS (about 12 dB under the voice once ducked), ducked a little more while the voice speaks, and faded out over the last 2 s.
// Output: docs/social/tiktok/posts/personal-year-2027/video.mp4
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
// Slide start times in the narration: hook, "Take your birth month", "Every number" (card 1),
// then each card at its theme ("Connection and Patience" ...), and "Find yours".
const CUES = [
  0, 2.85, 15.4, 18.6, 20.3, 22.1, 23.8, 25.4, 27.2, 28.8, 30.7, 32.95,
];
const VOICE = path.join(DIR, "voiceover.mp3");
const voiced = fs.existsSync(VOICE);
const MUSIC = path.join(DIR, "music.mp3");
const scored = voiced && fs.existsSync(MUSIC);
if (voiced) {
  const voiceLen = Number(
    execFileSync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "csv=p=0",
      VOICE,
    ]).toString(),
  );
  const end = voiceLen + 1.3;
  // Each shot lasts until the next cue plus the fade, so the fade into the next slide begins at its cue.
  CUES.forEach((c, k) => {
    const next = k + 1 < CUES.length;
    SHOTS[k][1] = (next ? CUES[k + 1] : end) - c + (next ? FADE : 0);
  });
}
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
let audio = [];
if (voiced) {
  const v = SHOTS.length;
  args.push("-i", VOICE);
  if (scored) {
    args.push("-i", MUSIC);
    const m = v + 1;
    const total = t.toFixed(3);
    parts.push(
      `[${v}:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000,apad,asplit=2[vk][vm]`,
      `[${m}:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-23:TP=-4:LRA=7,aresample=48000[mn]`,
      `[mn][vk]sidechaincompress=threshold=0.05:ratio=2:attack=30:release=500[md]`,
      `[md][vm]amix=inputs=2:duration=first:normalize=0,atrim=0:${total},afade=t=out:st=${(t - 2).toFixed(3)}:d=2[aout]`,
    );
    audio = ["-map", "[aout]"];
  } else audio = ["-map", `${v}:a`];
  audio.push("-c:a", "aac", "-b:a", "160k", "-ar", "48000");
}
args.push(
  "-filter_complex",
  parts.join(";"),
  "-map",
  `[${last}]`,
  ...audio,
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
