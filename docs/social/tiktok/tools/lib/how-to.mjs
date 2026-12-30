// Shared parts of Daisy's "how to read" series: she opens on camera, the app fills the screen in the
// middle while she talks, and she returns for the last line and the closing screen.
// Post folder: open.mp4 and end.mp4 (Daisy speaking), app.mp4 (the app), voiceover.mp3, music.mp3,
// timing.json (marks from a transcription), cards/ (any card art).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { FPS, POSTS, readTiming, webp } from "./card-video.mjs";
import { daisyVideo } from "./daisy.mjs";

// app: pieces of the app recording, [video second, app second, speed]. Each runs to the next piece.
// Speed 0 holds the picture. zoom: [from, to, scale, x, y], easing in and out around a point.
export async function howTo({ post, color = true, app, film, sound, end }) {
  const DIR = path.join(POSTS, post);
  const { cue: Q, total } = readTiming(DIR);
  const pieces = app(Q);
  const from = pieces[0][0],
    back = end(Q);
  const f = (t) => Math.round(t * FPS);
  // One track of pictures: Daisy, the app, Daisy. The page asks for frame n of it.
  const tmp = fs.mkdtempSync(path.join(DIR, ".track-"));
  const grab = (file, dir) => {
    fs.mkdirSync(path.join(tmp, dir));
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-i", path.join(DIR, file)],
      ...["-vf", `fps=${FPS}`, "-q:v", "2", path.join(tmp, dir, "%05d.jpg")],
    ]);
    return fs.readdirSync(path.join(tmp, dir)).length;
  };
  const count = {
    open: grab("open.mp4", "open"),
    app: grab("app.mp4", "app"),
    end: grab("end.mp4", "end"),
  };
  const at = (n) => {
    const t = n / FPS;
    if (n < f(from)) return ["open", n];
    if (n >= f(back)) return ["end", n - f(back)];
    const [s, a, v] = pieces.filter((q) => f(q[0]) <= n).pop();
    return ["app", Math.round((a + (t - s) * v) * FPS)];
  };
  const track = Array.from({ length: f(total) }, (_, n) => {
    const [dir, k] = at(n);
    return path.join(
      tmp,
      dir,
      `${String(Math.max(0, Math.min(count[dir] - 1, k)) + 1).padStart(5, "0")}.jpg`,
    );
  });
  const cards = path.join(DIR, "cards");
  const ART = Object.fromEntries(
    fs.existsSync(cards)
      ? fs
          .readdirSync(cards)
          .map((c) => [c.slice(0, -5), webp(path.join(cards, c))])
      : [],
  );
  try {
    await daisyVideo({
      post,
      color,
      track,
      // the scenes change on the same frame as the pictures, whatever the rounding of the marks
      data: { ART, APP: [from, back].map((t) => (f(t) - 0.01) / FPS) },
      film,
      sound,
    });
  } finally {
    fs.rmSync(tmp, { recursive: true });
  }
}
