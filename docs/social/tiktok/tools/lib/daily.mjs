// The daily post: the day's chart, number and card in one short video, leading to one piece of advice.
// The host (Daisy, or María in Spanish) speaks on camera only in the opening and closing clips, which are the same every day
// (series/daily: open.mp4, close.mp4). The body has her voice alone. The zodiac ring around her widens
// into the day's chart and later closes around her again, so the three parts look like one shot.
// Post folder: body.mp3 (the day's recording), music.mp3, sky.json (from sky-daily-brief.ts), and in
// art/: card.webp and back.webp. voiceover.mp3 and timing.json are written here from the recordings.
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { FPS, POSTS, webp } from "./card-video.mjs";
import { daisyVideo } from "./daisy.mjs";

const req = createRequire(
  path.resolve(POSTS, "../../../../celestial-atlas/package.json"),
);
// Words with full-height numerals. A canvas cannot ask a font for them, so this is a picture.
const figures = (width, height, defs, attrs, words) => {
  const font = fs.readFileSync(
    req.resolve(
      "@fontsource/cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2",
    ),
    "base64",
  );
  return `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>@font-face{font-family:C;src:url(data:font/woff2;base64,${font})}text{font-family:C;font-feature-settings:"lnum"}</style>${defs}<text ${attrs} text-anchor="middle">${words}</text></svg>`,
  ).toString("base64")}`;
};
export const numerals = (words) =>
  figures(
    1080,
    300,
    "",
    'x="540" y="200" font-size="190" fill="#fffaf0" style="filter:drop-shadow(0 0 14px #080310)"',
    words,
  );
// A large gold 1 or 2: the font's own old-style 1 looks like a Roman numeral, and its 2 is small.
export const goldFigure = (n) =>
  figures(
    900,
    900,
    '<linearGradient id="l" x2="0" y2="1"><stop offset=".2" stop-color="#fff0bf"/><stop offset=".55" stop-color="#e9c46a"/><stop offset=".85" stop-color="#a8752a"/></linearGradient>',
    'x="450" y="655" font-size="650" fill="url(#l)"',
    n,
  );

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

const REST = 0.5; // between the end of the body and the closing line
// Who presents the day: her clips, her colors, and her words on screen. María's is in maria.mjs.
const DAISY = {
  series: path.resolve(POSTS, "../series/daily"),
  tempo: 1.06,
  open: 2.4, // seconds of her opening line
  close: 6.9, // seconds of her closing clip, after any lead-in
  closeEnd: 6.86,
  lead: 0, // frames of the closing clip that come before her closing line
  bodyAt: 2.5, // the body starts as the ring opens
  T: {
    day: "DAY {} OF 31",
    here: "Here\u2019s your day.",
    hereAt: 1.2,
    number: "TODAY\u2019S NUMBER",
    card: "MY CARD TODAY",
    free: "YOUR CARD FOR TODAY IS FREE",
    own: "Get your own",
    tell: "What did you get?",
    cover: ["Your Day", "chart, number, card"],
    from: 0, // the chart's clock starts here
    // Her closing words, in seconds after the closing line starts
    end: {
      reach: "WE WANT TO REACH",
      goal: 0.85,
      month: ["follows this month", 1.58],
      go: 3.1, // the button lands on "that button"
      follow: "Follow",
      see: 4.08,
      lines: [
        ["See where the", 4.3],
        ["stars take us", 4.86],
        ["together", 5.98],
      ],
      chime: 4.9,
      smile: 6.8,
    },
  },
};

// Loudness of a stretch of a recording, so that the three pieces match.
const loudness = (file, from, to) => {
  const r = spawnSync("ffmpeg", [
    ...["-hide_banner", "-i", file],
    ...["-af", `atrim=${from}:${to},ebur128`, "-f", "null", "-"],
  ]).stderr.toString();
  return Number(r.match(/I:\s+(-[\d.]+) LUFS\s+Threshold/)[1]);
};

// day: { date, title, n (of 31), body: { from, to, marks } in seconds of body.mp3,
//        chart: { event, bodies, sign, when, title, sub, line, angle },
//        (angle: degrees between the two bodies when they do not meet; the second is further along)
//        (one body alone: the day it enters a new sign)
//        number: line, card: { name, line }, advice: [first, second] }
export async function dailyVideo(post, day, host = DAISY) {
  const {
    series: SERIES,
    tempo: TEMPO,
    close: CLOSE,
    bodyAt: BODY_AT,
    T,
    theme,
  } = host;
  const DIR = path.join(POSTS, post);
  const { from, to, marks } = day.body;
  const at = (x) => BODY_AT + (x - from) / TEMPO;
  const closing = at(to) + REST,
    total = closing + CLOSE;
  const pieces = [
    [path.join(SERIES, "open.mp3"), 0, host.open, 0, 1],
    [path.join(DIR, "body.mp3"), from - 0.04, to + 0.08, BODY_AT - 0.04, TEMPO],
    [path.join(SERIES, "close.mp3"), 0, host.closeEnd, closing, 1],
  ];
  execFileSync("ffmpeg", [
    ...["-loglevel", "error", "-y"],
    ...pieces.flatMap(([f]) => ["-i", f]),
    "-filter_complex",
    pieces
      .map(
        ([f, a, b, t, speed], i) =>
          `[${i}:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,volume=${(-18 - loudness(f, a, b)).toFixed(2)}dB,atempo=${speed},afade=t=in:d=0.02,adelay=${Math.round(t * 1000)}:all=1[p${i}];`,
      )
      .join("") +
      `[p0][p1][p2]amix=inputs=3:normalize=0,apad=whole_dur=${total}[v]`,
    ...["-map", "[v]", "-b:a", "192k", path.join(DIR, "voiceover.mp3")],
  ]);
  const cue = Object.fromEntries(
    Object.entries({ ...marks, bodyEnd: to }).map(([k, x]) => [
      k,
      +at(x).toFixed(3),
    ]),
  );
  fs.writeFileSync(
    path.join(DIR, "timing.json"),
    `${JSON.stringify(
      {
        note: "Written by tools/lib/daily.mjs. Seconds in voiceover.mp3.",
        tempo: 1,
        lead: 0,
        tail: 0,
        beat: { period: 0.6511, offset: 0.093 },
        lines: [["all", 0, +(total - 0.05).toFixed(3), 0]],
        marks: { ...cue, closing: +closing.toFixed(3) },
      },
      null,
      2,
    )}\n`,
  );

  // one picture per frame: her opening clip, then her closing clip
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "daily-"));
  const grab = (name) => {
    fs.mkdirSync(path.join(tmp, name));
    execFileSync("ffmpeg", [
      ...["-loglevel", "error", "-i", path.join(SERIES, `${name}.mp4`)],
      ...["-vf", `fps=${FPS}`, "-q:v", "2", path.join(tmp, name, "%04d.jpg")],
    ]);
    return fs.readdirSync(path.join(tmp, name)).length;
  };
  const count = { open: grab("open"), close: grab("close") };
  const track = Array.from({ length: Math.round(total * FPS) }, (_, n) => {
    const name = n / FPS < BODY_AT + 1 ? "open" : "close",
      k = name === "open" ? n : n - Math.round(closing * FPS) + host.lead;
    return path.join(
      tmp,
      name,
      `${String(Math.max(0, Math.min(count[name] - 1, k)) + 1).padStart(4, "0")}.jpg`,
    );
  });
  try {
    await daisyVideo({
      post,
      color: true,
      theme,
      track,
      data: {
        T,
        DAY: { ...day, sum: dayNumber(day.date) },
        ART: {
          card: webp(path.join(DIR, "art/card.webp")),
          back: webp(path.join(DIR, "art/back.webp")),
          date: numerals(day.title),
          goal: numerals("5,000"),
          figure: goldFigure(dayNumber(day.date).n),
        },
      },
      film,
      sound(fx, Q) {
        fx.whoosh(Q.chart - 0.45, 0.8);
        fx.whoosh(Q.bodyEnd - 0.1, 0.7);
        for (const c of [Q.number, Q.card, Q.start, Q.get]) fx.whoosh(c - 0.3);
        fx.chime(Q.meets);
        fx.boom(Q.four);
        fx.snap(Q.name - 0.3, 0.5);
        fx.chime(Q.name);
        fx.chime(Q.atlas);
        fx.boom(Q.closing + T.end.goal + 0.05);
        fx.chime(Q.closing + T.end.chime);
      },
    });
  } finally {
    fs.rmSync(tmp, { recursive: true });
  }
}

/* global Q, DAY, ART, T */
function film() {
  const W = 780, // the words stay clear of TikTok's buttons on the right
    pics = Object.fromEntries(
      Object.entries(ART).map(([k, src]) => {
        const i = new Image();
        i.src = src;
        return [k, i];
      }),
    ),
    OPEN = [Q.chart - 0.5, 0.75], // the ring widens into the chart
    SHUT = [Q.bodyEnd + 0.02, 0.7], // and closes around her again
    BODY = [Q.chart, Q.number, Q.card, Q.start, Q.get].map((x) => x - E);

  const head = (s, t, from) =>
    label(s, 540, 150, 36, { max: W, ...inn(t, from, 0.2) });
  const main = (s, t, from, y = 1270, size = 128) =>
    text(s, 540, y + lift(t, from), size, { max: W, ...inn(t, from) });
  const gold = (s, t, from, y = 1405, size = 100) =>
    ital(s, 540, y + lift(t, from), size, {
      max: W,
      fill: GOLD,
      ...inn(t, from),
    });

  // Draws something by itself on a clear picture and hands that picture back.
  const [KEEP, ONE, TWO] = [layer(), layer(), layer()];
  const onto = (c, from) => {
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, 1080, 1920);
    c.drawImage(from, 0, 0);
  };
  function apart(to, draw) {
    onto(KEEP, g.canvas);
    g.clearRect(0, 0, 1080, 1920);
    draw();
    onto(to, g.canvas);
    g.clearRect(0, 0, 1080, 1920);
    g.drawImage(KEEP.canvas, 0, 0);
    return to;
  }
  const lay = (c, o) => {
    g.globalAlpha = o;
    g.drawImage(c.canvas, 0, 0);
    g.globalAlpha = 1;
  };

  // Two bodies far apart are shown on the whole wheel, with the angle between them.
  const WHEEL = DAY.chart.angle ?? 0,
    LOW = WHEEL ? 125 : 0; // the wheel reaches further down, so its words sit lower

  // The zodiac: around her head at u = 0, the chart's own band at u = 1.
  function ring(u, top, o = 1) {
    if (o <= 0) return;
    const R = mix(532, WHEEL ? 450 : 1500, u),
      cy = mix(640, WHEEL ? 800 : 1920, u);
    apart(ONE, () =>
      band(540, cy, R, top, {
        inner: mix(1 - 58 / 532, WHEEL ? 0.84 : 1 - 210 / 1500, u),
        lit: WHEEL ? {} : { [DAY.chart.sign]: 0.35 },
      }),
    );
    // around her, it fades out above her shoulders
    ONE.globalCompositeOperation = "destination-in";
    const m = ONE.createLinearGradient(0, cy, 0, cy + 260);
    m.addColorStop(0, "#000");
    m.addColorStop(1, `rgba(0,0,0,${cl(u * 2)})`);
    ONE.fillStyle = m;
    ONE.fillRect(0, 0, 1080, 1920);
    lay(ONE, o);
  }
  // the chart's position when the ring reaches it
  const START =
    at(0)[N.indexOf(DAY.chart.bodies[0])] + (WHEEL ? WHEEL / 2 : -6);

  // The numeral, centred by its real shape, since old-style figures sit below the line
  function numeral(s, x, y, size, o, z) {
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.scale(z, z);
    if (s < 3) {
      const w = (900 * size) / 650;
      g.shadowColor = "rgba(233,196,106,.55)";
      g.shadowBlur = 70;
      g.drawImage(pics.figure, -w / 2, -w / 2, w, w);
      g.restore();
      return;
    }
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

  function chart(t) {
    const c = DAY.chart,
      s = BODY[0],
      ev = event(c.event),
      h = mix(T.from, ev.t, ease(p(t, s + 0.3, Q.meets - s - 0.3))),
      hit = p(t, Q.meets - 0.1, 0.3),
      mid = at(h)[N.indexOf(c.bodies[0])];
    if (WHEEL) {
      aspect(t, -9, h, c.bodies[1], c.bodies[0], WHEEL, hit);
      stamp(h, 225, 1, T.zone);
      return;
    }
    zoomed(h, 1500, mix(START, mid, ease(p(t, s + 0.3, 1.5))), {
      lit: { [c.sign]: 0.35 + 0.65 * p(t, Q.sign - 0.1, 0.3) },
      mark: { body: c.bodies[0], k: hit },
      bodies: c.bodies[1]
        ? [
            [c.bodies[1], 320, 78, hit],
            [c.bodies[0], 520, 100, hit],
          ]
        : [[c.bodies[0], 440, 120, hit]],
    });
    stamp(h, 250, 1, T.zone);
  }
  function chartWords(t) {
    const c = DAY.chart;
    if (t < Q.meets - 0.45) gold(c.when, t, BODY[0], 1290 + LOW, 116);
    else if (t < Q.plan - E) {
      main(c.title, t, Q.meets - 0.35, 1270 + LOW);
      gold(c.sub, t, Q.sign - 0.1, 1405 + LOW);
    } else {
      main(c.line[0], t, Q.plan - E, 1270 + LOW);
      gold(c.line[1], t, Q.plan + 0.45, 1405 + LOW);
    }
  }
  function number(t, s) {
    const n = DAY.sum.n,
      x = p(t, Q.four - E, 0.35),
      cy = 690,
      R = 330,
      three = DAY.sum.steps.length > 2, // some dates take three sums to reach one digit
      last = Math.min(Q.slowly + 0.7, BODY[2] - 0.5); // the last light has time to settle
    head(T.number, t, s);
    DAY.sum.steps.forEach((row, i) =>
      text(row, 540, three ? 212 + i * 50 : 235 + i * 58, 42, {
        font: "700 {}px 'Work Sans'",
        max: W,
        ...inn(t, s + 0.25 + i * 0.3, 0.2),
      }),
    );
    // as many lights as the number, set in place one at a time
    arc(540, cy, R, 3, GOLD, 0.5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - TAU / 4 + TAU / (2 * n),
        q = out(p(t, mix(Q.build, last, n > 1 ? i / (n - 1) : 0), 0.4)),
        r = mix(R + 90, R, q);
      spark(540 + Math.cos(a) * r, cy + Math.sin(a) * r, 56, q);
    }
    numeral(String(n), 540, cy, 650, x, mix(1.35, 1, out(x)));
    main(DAY.number[0], t, Q.build - 0.1);
    gold(DAY.number[1], t, Q.slowly);
  }
  function tarot(t, s) {
    const turn = ease(p(t, Q.name - 0.45, 0.6)),
      near = ease(p(t, Q.hand - 0.1, 2.4));
    card(540, 655, mix(900, 940, near), turn, mix(-0.05, 0, turn));
    head(T.card, t, s);
    main(DAY.card.name, t, Q.name);
    gold(DAY.card.line, t, Q.beginning);
  }
  // The chart, the number and the card side by side, leading to the advice.
  function advice(t, s) {
    const y = 560,
      meet = [540, 1065];
    const parts = [
      [
        205,
        () =>
          DAY.chart.bodies.forEach((b, i) =>
            DAY.chart.bodies[1]
              ? planet(b, 205, y + (i ? 62 : -58), i ? 48 : 60)
              : planet(b, 205, y, 84),
          ),
      ],
      [875, () => numeral(String(DAY.sum.n), 875, y, 270, 1, 1)],
      [540, () => card(540, y, 620, 1)],
    ];
    const run = ease(p(t, s + 0.35, 0.7));
    for (const [x] of parts) {
      const a = [x, x === 540 ? y + 320 : y + 160];
      line(
        a,
        [mix(a[0], meet[0], run), mix(a[1], meet[1], run)],
        4,
        GOLD,
        0.8 * p(run, 0, 0.1),
      );
    }
    spark(...meet, 60, p(t, s + 0.95, 0.25));
    parts.forEach(([x, draw], i) =>
      at2(x, y, pop(t, s + 0.02 + i * 0.12), () => {
        g.translate(-x, -y);
        if (x !== 540) {
          circle(x, y, 150, `rgba(${C.coin},.75)`);
          arc(x, y, 150, 4, GOLD);
        }
        draw();
      }),
    );
    main(DAY.advice[0], t, Q.start + 0.1, 1240, 116);
    const w = p(t, Q.write - 0.05, 0.9);
    g.save();
    g.beginPath();
    g.rect(0, 1280, 150 + W * w, 200);
    g.clip();
    ital(DAY.advice[1], 540, 1385, 100, { fill: GOLD, max: W });
    line([170, 1425], [910, 1425], 5, GOLD);
    g.restore();
    if (w > 0 && w < 1)
      circle(150 + W * w, 1395 + Math.sin(t * 40) * 14, 9, PALE);
  }
  function yours(t, s) {
    const u = out(p(t, s, 0.6));
    head(T.free, t, s);
    for (const d of [-1, 1, 0])
      card(540 + d * 235 * u, 645 + Math.abs(d) * 45, 780, 0, d * 0.16 * u);
    if (t < Q.tell - 0.1) main(T.own, t, s);
    else main(T.tell, t, Q.tell - 0.1);
    label("CELESTIAL ATLAS", 540, 1385, 50, {
      max: W,
      ...inn(t, Q.atlas - 0.1),
    });
    text("celestialatlas.app", 540, 1470, 60, {
      font: "700 {}px 'Work Sans'",
      ...inn(t, Q.atlas + 0.3),
    });
  }
  function body(t) {
    const k = Math.max(0, BODY.filter((c) => c <= t).length - 1);
    back(t, k === 2 ? 0.35 : 0);
    if (k === 0) {
      chart(t);
      chartWords(t);
    } else [number, tarot, advice, yours][k - 1](t, BODY[k]);
  }

  function opening(t) {
    const u = ease(p(t, ...OPEN)),
      gone = p(t, OPEN[0] + 0.1, 0.45),
      o = 1 - p(t, OPEN[0], 0.25);
    back(t);
    if (gone < 1) {
      apart(TWO, () => close(t, 0, { halo: 0 }));
      lay(TWO, 1 - ease(gone));
    }
    ring(u, START - 12 * (1 - ease(p(t, 0, OPEN[0] + OPEN[1]))));
    label(T.day.replace("{}", DAY.n), 540, 1230, 38, { o });
    g.globalAlpha = o;
    g.drawImage(pics.date, 0, 1190);
    g.globalAlpha = 1;
    if (o === 1) gold(T.here, t, T.hereAt, 1530, 110);
    else gold(T.here, 9, 9 - 0.28 * o, 1530, 110);
  }
  // Her closing words, with the times they are spoken in close.mp4
  function ending(t) {
    const q = Q.closing,
      its = T.end,
      go = q + its.go,
      a = 1 - p(t, go - 0.05, 0.25),
      b = 1 - p(t, q + its.see, 0.25);
    close(t, SHUT[0], { halo: 0 });
    if (a) {
      label(its.reach, 540, 1155, 42, {
        max: W,
        o: a * p(t, q + 0.05, 0.28),
      });
      const z = p(t, q + its.goal, 0.25);
      if (z)
        at2(540, 1265, mix(1.3, 1.12, out(z)), () => {
          g.globalAlpha = z * a;
          g.drawImage(pics.goal, -540, -140);
        });
      gold(
        its.month[0],
        a < 1 ? 9 : t,
        a < 1 ? 9 - 0.28 * a : q + its.month[1],
        1470,
        104,
      );
    } else if (b) {
      const z = pop(t, go + 0.14);
      at2(540, 1310, z * (1 + 0.04 * Math.sin((t - go) * 9)), () => {
        g.globalAlpha = b;
        box(-230, -72, 460, 144, 72, GOLD, b);
        words(its.follow, 0, 24, 72, { o: b });
      });
    } else {
      const [one, two, three] = its.lines;
      main(one[0], t, q + one[1], 1195, 104);
      main(two[0], t, q + two[1], 1310, 128);
      gold(three[0], t, q + three[1], 1430, 124);
    }
    text("celestialatlas.app", 540, 1555, 50, {
      font: "700 {}px 'Work Sans'",
      ...inn(t, q + 0.2),
    });
  }

  function scene(t) {
    const opened = OPEN[0] + OPEN[1];
    if (t < opened) {
      opening(t);
      if (t >= BODY[0]) chartWords(t);
    } else if (t < SHUT[0]) {
      const o = p(t, opened, 0.25);
      if (o < 1) {
        // the planets and the clock arrive on the ring once it has settled
        back(t);
        ring(1, START);
        apart(TWO, () => {
          back(t);
          chart(t);
        });
        lay(TWO, o);
        chartWords(t);
      } else body(t);
    } else {
      const k = p(t, ...SHUT);
      // the last scene clears before she appears, so the two never mix
      if (k < 0.4) body(t);
      apart(TWO, () => back(t));
      lay(TWO, p(k, 0, 0.35));
      apart(TWO, () => {
        back(t);
        ending(t);
      });
      lay(TWO, ease(p(k, 0.3, 0.45)));
      ring(1 - ease(k), START + 8 * (t - SHUT[0]) * 0.4, p(k, 0, 0.3));
    }
  }
  return {
    CUT: BODY.slice(1), // no flash of light at the two joins with Daisy
    scene,
    ready: Promise.all(Object.values(pics).map((i) => i.decode())),
    smile: Q.closing + T.end.smile,
    halo: () => ring(0, START),
    cover: [DAY.title.toUpperCase(), ...T.cover, 1545, T.coverDay],
  };
}
