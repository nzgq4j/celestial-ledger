// The daily post: the day's chart, number and card in one short video, leading to one piece of advice.
// Daisy speaks, but her picture is still; a ring around it moves with her voice.
// Post folder: voiceover.mp3, music.mp3, timing.json, sky.json (from sky-daily-brief.ts), and in art/:
// daisy.jpg, card.webp and back.webp.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { FPS, POSTS, readTiming, webp } from "./card-video.mjs";
import { daisyVideo } from "./daisy.mjs";

const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
// The date with full-height numerals. A canvas cannot ask a font for them, so this is a picture.
const dateArt = (words) => {
  const font = fs.readFileSync(
    req.resolve(
      "@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
    ),
    "base64",
  );
  return `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="300"><style>@font-face{font-family:C;src:url(data:font/woff2;base64,${font})}text{font:190px C;font-feature-settings:"lnum";fill:#fffaf0;filter:drop-shadow(0 0 14px #080310)}</style><text x="540" y="200" text-anchor="middle">${words}</text></svg>`,
  ).toString("base64")}`;
};

// The day's number, the way the app counts it: the digits of the date, added until one is left.
export function dayNumber(date) {
  const steps = [];
  let digits = date
    .split("-")
    .map((x) => String(Number(x)))
    .sort((a, b) => a.length - b.length)
    .join("");
  while (digits.length > 1) {
    const sum = [...digits].reduce((a, d) => a + Number(d), 0);
    steps.push(`${[...digits].join(" + ")} = ${sum}`);
    digits = String(sum);
  }
  return { n: Number(digits), steps };
}

// day: { date, weekday, title, n (of 31), chart: { event, bodies, sign, when, title, sub, line },
//        number: line, card: { name, line }, advice: [first, second] }
export async function dailyVideo(post, day) {
  const DIR = path.join(POSTS, post);
  const { tempo, total } = readTiming(DIR);
  // how loud her voice is on each frame, 0 to 1
  const raw = execFileSync(
    "ffmpeg",
    [
      ...["-loglevel", "error", "-i", path.join(DIR, "voiceover.mp3")],
      ...["-af", `atempo=${tempo}`, "-ac", "1", "-ar", "12000", "-f", "f32le"],
      "-",
    ],
    { maxBuffer: 1 << 26 },
  );
  const pcm = new Float32Array(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
  );
  const step = 12000 / FPS;
  const loud = Array.from({ length: Math.ceil(total * FPS) }, (_, f) => {
    const part = pcm.subarray(f * step, (f + 1) * step);
    return Math.sqrt(part.reduce((a, v) => a + v * v, 0) / (part.length || 1));
  });
  const top = Math.max(...loud);
  let v = 0;
  const VOICE = loud.map((x) => {
    const to = Math.min(1, (x / top) * 1.3);
    v += (to > v ? 0.6 : 0.22) * (to - v);
    return +v.toFixed(3);
  });
  await daisyVideo({
    post,
    color: true,
    track: [path.join(DIR, "art/daisy.jpg")],
    data: {
      VOICE,
      DAY: { ...day, sum: dayNumber(day.date) },
      ART: {
        card: webp(path.join(DIR, "art/card.webp")),
        back: webp(path.join(DIR, "art/back.webp")),
        date: dateArt(day.title),
      },
    },
    film,
    sound(fx, Q) {
      for (const c of [Q.chart, Q.number, Q.card, Q.start, Q.get])
        fx.whoosh(c - 0.3);
      fx.chime(Q.meets);
      fx.boom(Q.four);
      fx.snap(Q.name - 0.3, 0.5);
      fx.chime(Q.name);
      fx.chime(Q.atlas);
    },
  });
}

/* global Q, DAY, ART, VOICE */
function film() {
  const W = 780, // the words stay clear of TikTok's buttons on the right
    pics = Object.fromEntries(
      Object.entries(ART).map(([k, src]) => {
        const i = new Image();
        i.src = src;
        return [k, i];
      }),
    ),
    CUT = [0, Q.chart, Q.number, Q.card, Q.start, Q.get].map((x) =>
      Math.max(0, x - E),
    ),
    voice = (t) => VOICE[Math.min(VOICE.length - 1, Math.round(t * FPS))] || 0;

  // Daisy's still picture, with rings that open as she speaks
  function speaker(t, x = 540, y = 1140, r = 84) {
    const k = voice(t);
    for (const [d, o] of [
      [46, 0.3],
      [24, 0.6],
    ])
      arc(x, y, r + 6 + d * k, 4, GOLD, o * Math.min(1, k * 2));
    const size = r * 2.9;
    daisy(x - size / 2, y - size * 0.4, size, { circle: [x, y, r] });
    arc(x, y, r, 5, GOLD);
  }
  const head = (s, t, from) =>
    label(s, 540, 150, 36, { max: W, ...inn(t, from, 0.2) });
  const main = (s, t, from, y = 1360, size = 124) =>
    text(s, 540, y + lift(t, from), size, { max: W, ...inn(t, from) });
  const gold = (s, t, from, y = 1490, size = 96) =>
    ital(s, 540, y + lift(t, from), size, {
      max: W,
      fill: GOLD,
      ...inn(t, from),
    });

  // The numeral, centred by its real shape, since old-style figures sit below the line
  function numeral(s, x, y, size, o, z) {
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.scale(z, z);
    g.font = `700 ${size}px Cor`;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const m = g.measureText(s),
      l = g.createLinearGradient(0, -size * 0.35, 0, size * 0.35);
    l.addColorStop(0, "#fff0bf");
    l.addColorStop(0.55, GOLD);
    l.addColorStop(1, "#a8752a");
    g.fillStyle = l;
    g.shadowColor = "rgba(233,196,106,.55)";
    g.shadowBlur = 70;
    g.fillText(
      s,
      (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
      (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
    g.restore();
  }
  // The card: its back turns over to show the face. turn runs 0 to 1.
  function card(x, y, h, turn, tilt = 0) {
    const face = turn > 0.5,
      i = face ? pics.card : pics.back,
      w = (h * pics.card.width) / pics.card.height,
      s = Math.max(0.02, Math.abs(Math.cos(turn * Math.PI)));
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.scale(s, 1);
    g.shadowColor = "rgba(233,196,106,.5)";
    g.shadowBlur = 60;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 26);
    g.fillStyle = INK;
    g.fill();
    g.shadowBlur = 0;
    g.clip();
    g.drawImage(i, -w / 2, -h / 2, w, h);
    g.restore();
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k],
      c = DAY.chart;
    back(t, k === 3 ? 0.35 : 0);
    if (k === 0) {
      close(t, 0);
      label(`DAY ${DAY.n} OF 31`, 540, 1270, 38);
      g.drawImage(pics.date, 0, 1230);
      gold("Here\u2019s your day.", t, Q.day, 1560, 110);
    } else if (k === 1) {
      const ev = event(c.event),
        h = mix(0, ev.t, ease(p(t, s, Q.meets - s))),
        hit = p(t, Q.meets - 0.1, 0.3),
        lons = at(h),
        mid = lons[N.indexOf(c.bodies[0])];
      zoomed(h, 1500, mix(mid - 6, mid, ease(p(t, s, 1.6))), {
        lit: { [c.sign]: 0.35 + 0.65 * p(t, Q.sign - 0.1, 0.3) },
        mark: { body: c.bodies[0], k: hit },
        bodies: [
          [c.bodies[1], 320, 74, hit],
          [c.bodies[0], 510, 92, hit],
        ],
      });
      stamp(h, 250);
      speaker(t);
      if (t < Q.meets - 0.45) gold(c.when, t, s, 1370, 110);
      else if (t < Q.plan - E) {
        main(c.title, t, Q.meets - 0.35);
        gold(c.sub, t, Q.sign - 0.1);
      } else {
        main(c.line[0], t, Q.plan - E);
        gold(c.line[1], t, Q.plan + 0.45);
      }
    } else if (k === 2) {
      const n = DAY.sum.n,
        x = p(t, Q.four - E, 0.35),
        cy = 650,
        R = 295;
      head("TODAY\u2019S NUMBER", t, s);
      DAY.sum.steps.forEach((row, i) =>
        text(row, 540, 235 + i * 58, 42, {
          font: "700 {}px 'Work Sans'",
          max: W,
          ...inn(t, s + 0.25 + i * 0.3, 0.2),
        }),
      );
      // as many lights as the number, set in place one at a time
      arc(540, cy, R, 3, GOLD, 0.5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU - TAU / 4 + TAU / (2 * n),
          q = out(
            p(t, mix(Q.build, Q.slowly + 0.7, n > 1 ? i / (n - 1) : 0), 0.4),
          ),
          r = mix(R + 90, R, q);
        spark(540 + Math.cos(a) * r, cy + Math.sin(a) * r, 52, q);
      }
      numeral(String(n), 540, cy, 580, x, mix(1.35, 1, out(x)));
      speaker(t);
      main(DAY.number[0], t, Q.build - 0.1);
      gold(DAY.number[1], t, Q.slowly);
    } else if (k === 3) {
      const turn = ease(p(t, Q.name - 0.45, 0.6)),
        near = ease(p(t, Q.hand - 0.1, 2.4));
      card(540, 600, mix(840, 875, near), turn, mix(-0.05, 0, turn));
      head("MY CARD TODAY", t, s);
      speaker(t);
      main(DAY.card.name, t, Q.name);
      gold(DAY.card.line, t, Q.beginning);
    } else if (k === 4) {
      close(t, s);
      main(DAY.advice[0], t, Q.start + 0.1, 1340, 116);
      const w = p(t, Q.write - 0.05, 0.9);
      g.save();
      g.beginPath();
      g.rect(0, 1380, 150 + W * w, 200);
      g.clip();
      ital(DAY.advice[1], 540, 1490, 100, { fill: GOLD, max: W });
      line([170, 1530], [910, 1530], 5, GOLD);
      g.restore();
      if (w > 0 && w < 1)
        circle(150 + W * w, 1500 + Math.sin(t * 40) * 14, 9, PALE);
    } else {
      const u = out(p(t, s, 0.6));
      head("YOUR CARD FOR TODAY IS FREE", t, s);
      for (const [d, o] of [
        [-1, 0.9],
        [1, 0.9],
        [0, 1],
      ]) {
        g.save();
        g.globalAlpha = o;
        card(540 + d * 235 * u, 610 + Math.abs(d) * 45, 700, 0, d * 0.16 * u);
        g.restore();
      }
      speaker(t);
      if (t < Q.tell - 0.1) main("Get your own", t, s, 1360, 116);
      else main("What did you get?", t, Q.tell - 0.1, 1360, 116);
      label("CELESTIAL ATLAS", 540, 1465, 48, {
        max: W,
        ...inn(t, Q.atlas - 0.1),
      });
      text("celestialatlas.app", 540, 1545, 58, {
        font: "700 {}px 'Work Sans'",
        ...inn(t, Q.atlas + 0.3),
      });
    }
  }
  return {
    CUT,
    scene,
    ready: Promise.all(Object.values(pics).map((i) => i.decode())),
    smile: 0,
    cover: [DAY.title.toUpperCase(), "Your Day", "chart, number, card", 1545],
  };
}
