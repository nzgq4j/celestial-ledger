// Fast-paced TikTok video from a post folder's slides, voiceover.mp3, music.mp3 and timing.json
// (tempo, and one spoken line [slide, start, end] per slide, from ElevenLabs' word timings).
// The pauses between spoken lines are cut to PAUSE seconds and the voice is sped up by TEMPO
// (pitch kept); each slide starts when its line starts. Slides zoom in and slide across.
// 1080 x 1920, 30 fps, H.264 + AAC. Output: <folder>/video.mp4
// Usage: node docs/social/tiktok/tools/video-voiced-slides.mjs <post folder name>   (needs ffmpeg)
//   e.g. horoscopes-hype, aries-2027
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const NAME = process.argv[2];
if (!NAME) throw new Error("usage: video-voiced-slides.mjs <post folder name>");
const DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../posts",
  NAME,
);
const TIMING = JSON.parse(
  fs.readFileSync(path.join(DIR, "timing.json"), "utf8"),
);
const FPS = 30,
  XF = 0.2, // transition length
  PAUSE = 0.15, // kept between lines
  TEMPO = TIMING.tempo,
  TAIL = 0.8; // after the last word
const LINES = TIMING.lines;
for (const [f] of LINES)
  if (!fs.existsSync(path.join(DIR, f))) throw new Error(`missing ${f}`);

// Each line keeps up to PAUSE/2 of air either side, never past the midpoint to its neighbour;
// the new start of line k is its cue.
const seg = LINES.map(([, s, e], k) => [
  Math.max(0, s - PAUSE / 2, k > 0 ? (LINES[k - 1][2] + s) / 2 : 0),
  Math.min(
    e + PAUSE / 2,
    k + 1 < LINES.length ? (e + LINES[k + 1][1]) / 2 : Infinity,
  ),
]);
const cues = [];
let acc = 0;
for (const [s, e] of seg) {
  cues.push(acc / TEMPO);
  acc += e - s;
}
const total = acc / TEMPO + TAIL;
const music = Number(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration",
    "-of",
    "csv=p=0",
    path.join(DIR, "music.mp3"),
  ]).toString(),
);
if (music < total)
  throw new Error(
    `music ${music}s is shorter than the video ${total.toFixed(2)}s`,
  );

// Shot k runs from its cue to the next cue plus the transition.
const shots = LINES.map(([f], k) => [
  f,
  (k + 1 < LINES.length ? cues[k + 1] + XF : total) - cues[k],
]);
const args = ["-y", "-loglevel", "error"];
for (const [f, s] of shots)
  args.push(
    "-loop",
    "1",
    "-t",
    s.toFixed(3),
    "-framerate",
    String(FPS),
    "-i",
    path.join(DIR, f),
  );
const V = shots.length;
args.push(
  "-i",
  path.join(DIR, "voiceover.mp3"),
  "-i",
  path.join(DIR, "music.mp3"),
);

const parts = shots.map(([, s], i) => {
  const n = Math.round(s * FPS);
  return `[${i}:v]scale=2160:3840,zoompan=z='1+0.08*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},format=yuv420p,setsar=1[v${i}]`;
});
const moves = ["slideleft", "slideup", "slideright", "slidedown"];
let last = "v0";
for (let i = 1; i < V; i++) {
  parts.push(
    `[${last}][v${i}]xfade=transition=${moves[(i - 1) % 4]}:duration=${XF}:offset=${cues[i].toFixed(3)}[x${i}]`,
  );
  last = `x${i}`;
}
// Voice: the lines joined with short pauses, sped up, normalised to -14 LUFS.
seg.forEach(([s, e], k) =>
  parts.push(
    `[${V}:a]atrim=${s.toFixed(3)}:${e.toFixed(3)},asetpts=PTS-STARTPTS[s${k}]`,
  ),
);
parts.push(
  `${seg.map((_, k) => `[s${k}]`).join("")}concat=n=${seg.length}:v=0:a=1,atempo=${TEMPO},aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=${total.toFixed(3)},asplit=2[vk][vm]`,
  // Music about 9 dB under the voice, dipping slightly while she speaks, out over the last 1.2 s.
  `[${V + 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-21:TP=-3:LRA=7,aresample=48000,atrim=0:${total.toFixed(3)}[mn]`,
  `[mn][vk]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=300[md]`,
  `[md][vm]amix=inputs=2:duration=longest:normalize=0,atrim=0:${total.toFixed(3)},afade=t=out:st=${(total - 1.2).toFixed(3)}:d=1.2[aout]`,
);
args.push(
  "-filter_complex",
  parts.join(";"),
  "-map",
  `[${last}]`,
  "-map",
  "[aout]",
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
  "-c:a",
  "aac",
  "-b:a",
  "160k",
  "-ar",
  "48000",
  "-movflags",
  "+faststart",
  path.join(DIR, "video.mp4"),
);
execFileSync("ffmpeg", args, { stdio: "inherit" });
console.log(`done: ${path.join(DIR, "video.mp4")} (${total.toFixed(1)} s)`);
console.log("cues:", cues.map((c) => c.toFixed(2)).join(" "));
