// Shared parts of the frame-by-frame tarot card videos: spoken-line timing, HTML frames drawn at
// exact times in Chromium, sound effects made here, and the final mix.
// 1080 x 1920, 30 fps, H.264 + AAC. Keep video.mp4 well under 30 MB: the TikTok uploader refused 30.7 MB.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "../../../../../celestial-atlas/");
export const POSTS = path.resolve(HERE, "../../posts");
const { chromium } = createRequire(path.join(APP, "package.json"))(
  "playwright",
);
export const FPS = 30;
const WORKERS = 4,
  AIR = 0.05; // kept either side of a spoken line

const b64 = (f) => fs.readFileSync(f).toString("base64");
export const webp = (f) => `data:image/webp;base64,${b64(f)}`;
export const FONTS = [700, 900]
  .map(
    (w) =>
      `@font-face{font-family:'Work Sans';font-weight:${w};src:url(data:font/woff2;base64,${b64(path.join(APP, `node_modules/@fontsource/work-sans/files/work-sans-latin-${w}-normal.woff2`))}) format('woff2');}`,
  )
  .join("");

// timing.json: lines are [id, start, end, pause after], marks are single words inside a line.
// Returns the audio segments, the output time of every line and mark, and the video length.
export function readTiming(dir) {
  const { tempo, lines, marks, lead, tail, beat } = JSON.parse(
    fs.readFileSync(path.join(dir, "timing.json"), "utf8"),
  );
  const seg = [],
    cue = {};
  let acc = lead;
  for (const [k, [id, s, e, pause]] of lines.entries()) {
    // never past the midpoint to the neighbouring line
    const a = Math.max(0, s - AIR, k ? (lines[k - 1][2] + s) / 2 : 0),
      b = Math.min(
        e + AIR,
        k + 1 < lines.length ? (e + lines[k + 1][1]) / 2 : 1e9,
      );
    cue[id] = acc + (s - a) / tempo;
    cue[`${id}End`] = acc + (e - a) / tempo;
    for (const [m, at] of Object.entries(marks))
      if (at >= s && at <= e) cue[m] = acc + (at - a) / tempo;
    seg.push([a, b, acc]);
    acc += (b - a) / tempo + pause;
  }
  for (const m of Object.keys(marks))
    if (!(m in cue)) throw new Error(`mark ${m} is outside every line`);
  return {
    tempo,
    seg,
    cue,
    beat,
    total: Math.round((acc + tail) * FPS) / FPS,
  };
}

// ---- sound effects -----------------------------------------------------------------------
const SR = 48000;
export function soundTrack(total) {
  const fx = new Float32Array(Math.ceil(total * SR));
  let rs = 11;
  const noise = () => ((rs = (rs * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (at, len, fn) => {
    const s0 = Math.round(at * SR);
    for (let k = 0; k < len * SR; k++)
      if (s0 + k >= 0 && s0 + k < fx.length)
        fx[s0 + k] += fn(k / SR, k / SR / len);
  };
  return {
    whoosh(at, len = 0.36, vol = 0.55) {
      let lp = 0;
      add(at, len, (_, u) => {
        lp += (0.03 + 0.22 * Math.sin(Math.PI * u)) * (noise() - lp);
        return lp * Math.sin(Math.PI * u) ** 2 * vol;
      });
    },
    snap(at, vol = 0.35) {
      let lp = 0;
      add(at, 0.06, (t) => {
        lp += 0.5 * (noise() - lp);
        return lp * Math.exp(-t * 70) * vol;
      });
    },
    boom(at, chime = true) {
      let ph = 0;
      add(at, 0.45, (t) => {
        ph += (2 * Math.PI * (48 + 90 * Math.exp(-t * 22))) / SR;
        return Math.sin(ph) * Math.exp(-t * 8) * 0.5;
      });
      if (chime)
        [1567.98, 1975.53, 2349.32, 3135.96].forEach((f, k) =>
          add(
            at + 0.03 + k * 0.05,
            0.7,
            (t) => Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7) * 0.07,
          ),
        );
    },
    // a soft bell with a long tail, for slow videos
    chime(at, vol = 0.05) {
      [783.99, 1174.66, 1567.98].forEach((f, k) =>
        add(
          at + k * 0.14,
          2.6,
          (t) =>
            Math.sin(2 * Math.PI * f * t) *
            Math.min(1, t * 60) *
            Math.exp(-t * 2) *
            vol,
        ),
      );
    },
    // a recording: raw 32-bit samples at 48 kHz, one channel
    play(at, samples, vol = 1) {
      add(
        at,
        samples.length / SR,
        (t) => (samples[Math.round(t * SR)] ?? 0) * vol,
      );
    },
    write(file) {
      const wav = Buffer.alloc(44 + fx.length * 2);
      wav.write("RIFF", 0);
      wav.writeUInt32LE(36 + fx.length * 2, 4);
      wav.write("WAVEfmt ", 8);
      wav.writeUInt32LE(16, 16);
      wav.writeUInt16LE(1, 20);
      wav.writeUInt16LE(1, 22);
      wav.writeUInt32LE(SR, 24);
      wav.writeUInt32LE(SR * 2, 28);
      wav.writeUInt16LE(2, 32);
      wav.writeUInt16LE(16, 34);
      wav.write("data", 36);
      wav.writeUInt32LE(fx.length * 2, 40);
      fx.forEach((v, k) =>
        wav.writeInt16LE(
          Math.round(Math.max(-1, Math.min(1, v)) * 32767),
          44 + k * 2,
        ),
      );
      fs.writeFileSync(file, wav);
    },
  };
}

// ---- frames and mix ----------------------------------------------------------------------
// html must define window.draw(seconds). Raise crf for videos with constant motion, to stay under 30 MB.
// "--still t,t,t dir" writes single frames instead.
export async function build({
  dir,
  html,
  timing,
  fx,
  coverAt,
  crf = 24,
  audio = "160k",
}) {
  const { total, seg, tempo, cue } = timing;
  const browser = await chromium.launch();
  const newPage = async () => {
    const pg = await browser.newPage({
      viewport: { width: 1080, height: 1920 },
    });
    pg.on("pageerror", (e) => {
      throw e;
    });
    await pg.setContent(html, { waitUntil: "load" });
    await pg.evaluate(async () => {
      await Promise.all([...document.images].map((i) => i.decode()));
      if (window.ready) window.ready();
      window.draw(0);
      await document.fonts.ready;
    });
    return pg;
  };
  const shot = async (pg, t, file, type = "jpeg") => {
    await pg.evaluate((x) => window.draw(x), t);
    await pg.screenshot({
      path: file,
      type,
      ...(type === "jpeg" ? { quality: 95 } : {}),
    });
  };
  const st = process.argv.indexOf("--still");
  if (st > 0) {
    const pg = await newPage();
    const list = process.argv[st + 1].split(",").map(Number);
    for (const [k, t] of list.entries())
      await shot(
        pg,
        t,
        path.join(process.argv[st + 2], `${String(k).padStart(2, "0")}.jpg`),
      );
    await browser.close();
    console.log(total, JSON.stringify(cue));
    return;
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "card-video-"));
  const N = Math.round(total * FPS);
  let next = 0;
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const pg = await newPage();
      while (next < N) {
        const f = next++;
        await shot(
          pg,
          f / FPS,
          path.join(tmp, `${String(f).padStart(5, "0")}.jpg`),
        );
      }
    }),
  );
  await shot(await newPage(), coverAt, path.join(dir, "cover.png"), "png");
  await browser.close();
  fx.write(path.join(tmp, "fx.wav"));

  const D = total.toFixed(3);
  const parts = seg.map(
    ([a, b, at], k) =>
      `[1:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS,atempo=${tempo},afade=t=in:d=0.015,adelay=${Math.round(at * 1000)}:all=1[s${k}]`,
  );
  parts.push(
    `${seg.map((_, k) => `[s${k}]`).join("")}amix=inputs=${seg.length}:duration=longest:normalize=0,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur=${D},asplit=2[vk][vm]`,
    `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-21:TP=-3:LRA=7,aresample=48000,atrim=0:${D}[mn]`,
    `[mn][vk]sidechaincompress=threshold=0.05:ratio=2:attack=20:release=300[md]`,
    `[3:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.55[fx]`,
    `[md][vm][fx]amix=inputs=3:duration=longest:normalize=0,aresample=192000,alimiter=limit=0.76:level=0,aresample=48000,atrim=0:${D},afade=t=out:st=${(total - 0.9).toFixed(3)}:d=0.9[aout]`,
  );
  const out = path.join(dir, "video.mp4");
  await new Promise((ok, no) =>
    spawn(
      "ffmpeg",
      [
        ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
        ...["-i", path.join(tmp, "%05d.jpg")],
        ...["-i", path.join(dir, "voiceover.mp3")],
        ...["-i", path.join(dir, "music.mp3")],
        ...["-i", path.join(tmp, "fx.wav")],
        ...["-filter_complex", parts.join(";")],
        ...["-map", "0:v", "-map", "[aout]"],
        ...["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"],
        ...["-colorspace", "bt709", "-color_primaries", "bt709"],
        ...["-color_trc", "bt709", "-color_range", "tv"],
        ...[
          "-c:v",
          "libx264",
          "-preset",
          "medium",
          "-crf",
          String(crf),
          "-r",
          "30",
        ],
        ...["-c:a", "aac", "-b:a", audio, "-ar", "48000", "-t", D],
        ...["-movflags", "+faststart", out],
      ],
      { stdio: "inherit" },
    ).on("exit", (c) => (c ? no(new Error(`ffmpeg exit ${c}`)) : ok())),
  );
  fs.rmSync(tmp, { recursive: true });
  console.log(`done: ${out} ${D} s`);
}
