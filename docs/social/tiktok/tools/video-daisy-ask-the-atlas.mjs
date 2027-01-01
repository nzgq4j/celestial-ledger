// "Ask the Atlas" (Daisy introduces the feature): she opens and closes on camera in full motion, and the
// app fills the screen in between. Shared parts are in lib/daisy.mjs.
// Post folder: open.mp4 and close.mp4 (Daisy, in step with the voice), app/ (from capture-ask.mjs),
// voiceover.mp3, music.mp3, timing.json. Until her clips exist, open-frame.png and start-frame.png stand in.
// Usage: node docs/social/tiktok/tools/video-daisy-ask-the-atlas.mjs [--still seconds,seconds dir]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { FPS, POSTS, readTiming } from "./lib/card-video.mjs";
import { daisyVideo } from "./lib/daisy.mjs";

const post = "daisy-ask-the-atlas";
const DIR = path.join(POSTS, post);
const { cue: Q, total } = readTiming(DIR);
const E = 0.06;
// The globe is asked as the phone is shaken, and the answer settles 2.9 seconds later.
const ASKED = Q.wait - 0.25;
const AT = {
  app: Q.openEnd + 0.22, // before she blinks
  idle: Q.think - E,
  asked: ASKED,
  trust: Q.free - E,
  friend: Q.free + 1.45,
  close: Q.close - E,
  end: total,
};
const tmp = fs.mkdtempSync(path.join(DIR, ".track-"));
const grab = (file, name) => {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  const still = file.endsWith(".png");
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-i", path.join(DIR, file), "-vf"],
    `${still ? "" : `fps=${FPS},`}scale=1080:1920:flags=lanczos`,
    ...["-q:v", "2", path.join(dir, "%05d.jpg")],
  ]);
  const all = fs.readdirSync(dir).sort();
  return (n) =>
    path.join(dir, all[Math.max(0, Math.min(all.length - 1, Math.round(n)))]);
};
const has = (f) => fs.existsSync(path.join(DIR, f));
const daisy = (f, still) => (has(f) ? f : still);
const clips = {
  open: grab(daisy("open.mp4", "open-frame.png"), "open"),
  tarot: grab("app/tarot.png", "tarot"),
  idle: grab("app/idle.mp4", "idle"),
  door: grab("app/door.mp4", "door"),
  trust: grab("app/trust.mp4", "trust"),
  friend: grab("app/friend.mp4", "friend"),
  close: grab(daisy("close.mp4", "start-frame.png"), "close"),
};
const track = Array.from({ length: Math.round(total * FPS) }, (_, n) => {
  const t = (n + 0.01) / FPS;
  const since = (s) => Math.floor((t - s) * FPS + 0.5);
  if (t < AT.app) return clips.open(n);
  if (t < AT.idle) return clips.tarot(0);
  if (t < AT.asked) return clips.idle(since(AT.idle));
  if (t < AT.trust) return clips.door(since(AT.asked));
  // two more answers, joined where the die comes up
  if (t < AT.friend) return clips.trust(56 + since(AT.trust));
  if (t < AT.close) return clips.friend(56 + since(AT.friend));
  return clips.close(since(AT.close));
});

/* global Q, AT, MOVING */
function film() {
  // Daisy fills the screen; the stand-in picture moves closer very slowly
  const her = (t, from) => {
    const z = MOVING ? 1 : 1 + 0.012 * (t - from);
    g.drawImage(img, 540 - 540 * z, 760 - 760 * z, 1080 * z, 1920 * z);
    const l = g.createLinearGradient(0, 1180, 0, 1920);
    l.addColorStop(0, "rgba(14,6,30,0)");
    l.addColorStop(0.35, "rgba(14,6,30,.72)");
    l.addColorStop(1, "rgba(14,6,30,.86)");
    g.fillStyle = l;
    g.fillRect(0, 1180, 1080, 740);
  };
  const ring = (t, a, b, draw) => {
    const o = p(t, a, 0.2) * (1 - p(t, b - 0.2, 0.2));
    if (!o) return;
    g.save();
    g.globalAlpha = o * (0.75 + 0.25 * Math.sin((t - a) * 6));
    g.strokeStyle = GOLD;
    g.lineWidth = 8;
    g.shadowColor = GOLD;
    g.shadowBlur = 30;
    g.beginPath();
    draw();
    g.stroke();
    g.restore();
  };
  function opening(t) {
    her(t, 0);
    if (t < Q.open - 0.1) {
      // before she speaks: a text typed, then deleted again
      const full = "Hey, so about",
        n = Math.round(
          full.length * (p(t, 0.1, 0.62) - p(t, Q.open - 0.5, 0.36)),
        );
      box(150, 1380, 780, 150, 75, "#7c4dff");
      text(`${full.slice(0, n)}|`, 212, 1474, 64, {
        font: "600 {}px 'Work Sans'",
        align: "left",
      });
    } else if (t < Q.so - E) {
      const four = Q.open + 1.45;
      text("The same text,", 540, 1400, 124, inn(t, Q.open + 0.25, 0.2));
      ital("rewritten four times.", 540, 1530 + lift(t, four), 112, {
        ...inn(t, four, 0.2),
        fill: GOLD,
      });
    } else {
      text("So I asked", 540, 1400, 124, inn(t, Q.so, 0.15));
      ital("the Atlas.", 540, 1550 + lift(t, Q.so + 0.5), 170, {
        ...inn(t, Q.so + 0.5, 0.15),
        fill: GOLD,
      });
    }
  }
  function tarot(t) {
    app(t);
    ring(t, Q.top, AT.idle, () => {
      g.roundRect(10, 539, 1060, 263, 62);
    });
    says(
      t,
      [
        [Q.new, Q.tarot - 0.06, "New in Celestial Atlas"],
        [Q.tarot, Q.top - 0.06, "Open Tarot."],
        [Q.top, AT.idle, "It\u2019s right at the top."],
      ],
      1330,
    );
  }
  function globe(t) {
    // the whole phone shakes as she says so
    const k = p(t, Q.shake - 0.1, 0.3) * (1 - p(t, AT.asked + 0.75, 0.45));
    if (k > 0) back(t);
    g.save();
    const s = 1 - 0.14 * ease(k),
      u = t - Q.shake - 0.35,
      a = u > 0 ? Math.exp(-Math.max(0, u - 0.8) * 4) * Math.min(1, u * 5) : 0;
    g.translate(540 + Math.sin(u * 30) * 34 * a * k, 960);
    g.rotate(Math.sin(u * 30 + 0.6) * 0.045 * a * k);
    g.scale(s, s);
    g.translate(-540, -960);
    if (k > 0) {
      g.beginPath();
      g.roundRect(0, 0, 1080, 1920, 90 * k);
      g.clip();
    }
    app(t, [
      [Q.door - 0.9, AT.trust + 1, 1.13, 540, 860],
      ...(t >= AT.trust ? [[AT.trust - 1, AT.close + 1, 1.13, 540, 860]] : []),
    ]);
    ring(t, Q.tap, Q.shake, () => g.arc(540, 860, 480, 0, Math.PI * 2));
    if (k > 0) {
      g.restore();
      g.save();
      g.translate(540 + Math.sin(u * 30) * 34 * a * k, 960);
      g.rotate(Math.sin(u * 30 + 0.6) * 0.045 * a * k);
      g.scale(s, s);
      g.strokeStyle = GOLD;
      g.globalAlpha = k;
      g.lineWidth = 8;
      g.beginPath();
      g.roundRect(-540, -960, 1080, 1920, 90 * k);
      g.stroke();
    }
    g.restore();
    // one solid band over the app's own hint while she explains it; it follows the shaking phone
    const low = mix(1478, 1410, ease(k));
    if (t < Q.wait + 0.6)
      box(70, low - 78, 940, 134, 34, "#150924", p(t, AT.idle, 0.12));
    says(
      t,
      [
        [Q.think, Q.type - 0.06, "Think of your question."],
        [Q.type, Q.tap - 0.1, "Nothing to type."],
        [Q.tap, Q.shake - 0.06, "Tap the globe\u2026"],
        [Q.shake, Q.wait + 0.6, "\u2026or shake your phone."],
        [Q.okay, AT.trust - 0.05, "Okay. I\u2019m sending it."],
        [Q.free, Q.ask - 0.06, "It\u2019s free."],
        [Q.ask, AT.close, "Ask as often as you like."],
      ],
      // over the app's own hint, which says the same
      t < Q.door ? low : 1560,
    );
  }
  function ending(t) {
    her(t, AT.close);
    label("CELESTIAL ATLAS", 540, 1330, 46, inn(t, Q.close, 0.2));
    ital("Ask the Atlas", 540, 1490 + lift(t, Q.close), 160, {
      ...inn(t, Q.close, 0.2),
      fill: GOLD,
    });
    text("celestialatlas.app", 540, 1600, 62, {
      ...inn(t, Q.atlas, 0.2),
      font: "700 {}px 'Work Sans'",
    });
  }
  return {
    CUT: [0.002, AT.app, AT.idle, AT.trust, AT.friend, AT.close].map(
      (c) => c - 0.002,
    ),
    scene(t) {
      if (t < AT.app) opening(t);
      else if (t < AT.idle) tarot(t);
      else if (t < AT.close) globe(t);
      else ending(t);
    },
    smile: AT.end - 0.2,
    face() {
      her(AT.close, AT.close);
      label("NEW IN CELESTIAL ATLAS", 540, 1330, 44);
      ital("Ask the Atlas", 540, 1500, 176, { fill: GOLD });
    },
  };
}

const samples = new Float32Array(
  new Uint8Array(
    execFileSync(
      "ffmpeg",
      [
        ...["-loglevel", "error", "-i", path.join(DIR, "app/ask.wav")],
        ...["-f", "f32le", "-ac", "1", "-ar", "48000", "-"],
      ],
      { maxBuffer: 1e8 },
    ),
  ).buffer,
);
try {
  await daisyVideo({
    post,
    color: true,
    track,
    data: { AT, MOVING: has("open.mp4") && has("close.mp4") },
    film,
    sound(fx) {
      for (let k = 0; k < 9; k++)
        fx.snap(0.12 + k * 0.066 + (k % 3) * 0.008, 0.16);
      for (let k = 0; k < 6; k++) fx.snap(Q.open - 0.5 + k * 0.06, 0.12);
      fx.whoosh(AT.app - 0.2, 0.45, 0.3);
      fx.chime(Q.top, 0.035);
      fx.whoosh(AT.idle - 0.2, 0.45, 0.25);
      fx.play(AT.asked, samples, 1.5);
      fx.snap(Q.okay, 0.26);
      for (const c of [AT.trust, AT.friend]) fx.chime(c + 0.25, 0.03);
      fx.whoosh(AT.close - 0.2, 0.45, 0.3);
    },
  });
} finally {
  fs.rmSync(tmp, { recursive: true });
}
