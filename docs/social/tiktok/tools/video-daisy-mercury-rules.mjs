// "Mercury Retrograde: The Rules" (evergreen): the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// Six rules on six gold-framed cards, with a rewind on every cut. The year ring and the loop are drawn from
// mercury.json (sky-mercury.ts); the closing chart is the example in sky.json, with its Mercury lit.
// Usage: node docs/social/tiktok/tools/video-daisy-mercury-rules.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q, MERCURY */
function film() {
  const ROSE = "#ff6f91",
    W = 880,
    H = 420;
  // heading, its mark, setup line and mark, punchline and mark, card light
  const RULES = [
    [
      "Rule one",
      "r1",
      "Back up your phone.",
      "back",
      "Now. I\u2019ll wait.",
      "now",
      ["#9fe3dc", "#1d5a68"],
    ],
    [
      "Rule two",
      "r2",
      "Reread the text.",
      "reread",
      "Then check who it\u2019s going to.",
      "then",
      ["#ffc1d4", "#8a2f62"],
    ],
    [
      "Rule three",
      "r3",
      "Leave early.",
      "leave",
      "The train already knows.",
      "train",
      ["#ffd593", "#a4562a"],
    ],
    [
      "Rule four",
      "r4",
      "Read the contract.",
      "read",
      "Especially the tiny part.",
      "tiny",
      ["#c9e59c", "#38704f"],
    ],
    [
      "Rule five",
      "r5",
      "Your ex will text.",
      "ex",
      "That\u2019s not fate. That\u2019s Tuesday.",
      "fate",
      ["#b3c9ff", "#4650b4"],
    ],
    [
      "Rule six",
      "r6",
      "You can\u2019t blame Mercury for everything.",
      "blame",
      "Some of that was you.",
      "some",
      ["#e2c2ff", "#6334a0"],
    ],
  ];
  const CUT = [
    0,
    Q.happens,
    Q.you,
    Q.loop,
    ...RULES.map((r) => Q[r[1]]),
    Q.lasts,
    Q.see,
  ].map((x) => Math.max(0, x - E));

  function phone(x, y, w, h, inside) {
    box(x - 12, y - 12, w + 24, h + 24, 38, DARK);
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 28);
    g.clip();
    g.fillStyle = "#2b1650";
    g.fillRect(x, y, w, h);
    inside();
    g.restore();
    box(x + w / 2 - 28, y + 10, 56, 14, 7, DARK);
  }
  const CARD = [
    // I: the longest progress bar in the world
    (t) => {
      const c = p(t, Q.back, 1.1),
        waiting = t >= Q.wait - 0.05,
        pc = waiting ? 3 : t >= Q.now ? 2 : 1;
      phone(120, 36, 200, 400, () => {
        for (let k = 0; k < 12; k++)
          box(
            134 + (k % 3) * 60,
            82 + Math.floor(k / 3) * 62,
            52,
            54,
            6,
            ["#ff9d76", "#8fb8ff", "#ffd98a", "#9bd6a5", "#e39ad0"][
              (k * 3) % 5
            ],
          );
      });
      for (const [x, y, r] of [
        [560, 150, 70],
        [640, 116, 88],
        [724, 156, 66],
      ])
        circle(x, y, r, IVORY);
      box(496, 146, 292, 80, 40, IVORY);
      if (c)
        for (let k = 0; k < 4; k++) {
          const u = (t * 0.55 + k / 4) % 1;
          at2(
            mix(330, 560, u),
            220 - Math.sin(u * Math.PI) * 130,
            0.9,
            () => {
              box(-28, -30, 56, 62, 4, IVORY, Math.sin(u * Math.PI));
              box(
                -22,
                -24,
                44,
                40,
                2,
                ["#ff9d76", "#8fb8ff", "#ffd98a", "#9bd6a5"][k],
                Math.sin(u * Math.PI),
              );
            },
            u - 0.4,
          );
        }
      words(`${pc}%`, 640, 194, 92);
      box(480, 266, 320, 34, 17, DARK);
      box(486, 272, 24 + pc * 5, 22, 11, "#ffcf5a");
      const w = pop(t, Q.wait);
      if (w)
        at2(640, 354, w, () =>
          words("6 hours left", 0, 14, 46, { fill: IVORY }),
        );
      else words("backing up", 640, 366, 38, { fill: IVORY, o: c });
    },
    // II: right message, wrong person
    (t) => {
      box(50, 34, 780, 92, 22, IVORY);
      words("To:", 118, 98, 50, { o: 0.6 });
      const who = pop(t, Q.going);
      if (who)
        at2(270, 80, who, () => {
          box(-96, -34, 192, 68, 34, "#d8263d");
          words("Boss", 0, 17, 48, { fill: IVORY });
        });
      else if (Math.sin(t * 9) > 0) box(168, 56, 5, 48, 0, DARK);
      const shake = t > Q.going && t < Q.going + 0.5 ? Math.sin(t * 60) * 8 : 0;
      at2(510 + shake, 236, pop(t, Q.r2 + 0.25), () => {
        box(-320, -76, 640, 152, 50, "#4a5fd0");
        words("my boss is a", 0, -10, 54, { fill: IVORY });
        words("NIGHTMARE", 0, 52, 62, { fill: IVORY });
        const r = p(t, Q.reread, 1.1);
        if (r && r < 1)
          box(-300 + 560 * r, -64, 44, 128, 14, "rgba(255,240,180,.45)");
      });
      at2(730, 366, 1 + 0.06 * Math.sin(t * 8), () => {
        box(-90, -34, 180, 68, 34, "#2f9e6a");
        words("SEND", 0, 15, 42, { fill: IVORY });
      });
      // the finger that nearly pressed it
      const d = who ? 60 : 12 + 10 * Math.sin(t * 8);
      at2(774, 372 + d, 1, () => {
        box(-20, 0, 42, 150, 20, DARK);
        box(-46, 62, 110, 110, 30, DARK);
      });
    },
    // III: departures
    (t) => {
      box(46, 28, 788, 366, 20, DARK);
      label("DEPARTURES", 270, 80, 36, { shadow: 0 });
      words("8:15", 754, 82, 44, { fill: "#ffcf5a" });
      [
        ["8:20", "Work", "DELAYED"],
        ["8:45", "Brunch", "CANCELED"],
        ["9:10", "Your sister", "LOST"],
        ["9:30", "Anywhere", "NO"],
      ].forEach(([a, b, c], k) => {
        const y = 108 + k * 70,
          at = Q.train + 0.1 + k * 0.17,
          f = p(t, at, 0.16);
        box(66, y, 748, 60, 6, "#2c1650");
        const row = { fill: IVORY, align: "left" };
        words(a, 86, y + 44, 40, { ...row, fill: "#ffcf5a" });
        words(b, 220, y + 44, 40, row);
        g.save();
        g.translate(0, y + 30);
        g.scale(1, Math.max(0.04, Math.abs(1 - 2 * f)));
        const late = f > 0.5;
        words(late ? c : "ON TIME", 796, 14, 40, {
          align: "right",
          fill: late ? "#ff7d6b" : "#9be08a",
        });
        g.restore();
      });
    },
    // IV: the tiny part
    (t) => {
      const u = out(p(t, Q.tiny - 0.1, 0.4));
      at2(
        400,
        226,
        1,
        () => {
          box(-216, -206, 440, 430, 8, "rgba(20,8,40,.4)");
          box(-226, -216, 440, 430, 8, "#fff6dd");
          words("CONTRACT", -6, -150, 54);
          for (let k = 0; k < 7; k++)
            path(
              [
                [-186, -112 + k * 26],
                [k % 3 === 2 ? 60 : 172, -112 + k * 26],
              ],
              8,
              "#cbb98f",
            );
          path(
            [
              [-186, 118],
              [-20, 118],
            ],
            4,
            DARK,
          );
          words("X", -166, 110, 40, { fill: "#d8263d" });
          words("renews forever. also, we get the couch.", -6, 152, 17, {
            o: 0.75,
          });
        },
        -0.02,
      );
      const x = mix(760, 470, u),
        y = mix(120, 300, u);
      path(
        [
          [x + 78, y + 78],
          [x + 158, y + 158],
        ],
        34,
        "#6d3f14",
      );
      circle(x, y, 118, "#ffcf5a");
      circle(x, y, 104, u > 0.5 ? "#fffdf4" : "#e6f4ff", u > 0.5 ? 1 : 0.8);
      const o = p(t, Q.tiny + 0.15, 0.2);
      words("also, we get", x, y - 6, 30, { o });
      words("the couch.", x, y + 40, 38, { o, fill: "#d8263d" });
      path(
        [
          [x - 72, y - 38],
          [x - 46, y - 70],
        ],
        9,
        IVORY,
      );
    },
    // V: it is always a Tuesday
    (t) => {
      const buzz = t < Q.ex + 0.8 ? Math.sin(t * 70) * 5 : 0,
        day = pop(t, Q.tuesday + 0.2);
      at2(236 + buzz, 0, 1, () => {
        phone(-150, 30, 300, 420, () => {
          words("1:47", 0, 118, 78, { fill: IVORY });
          at2(0, 206, pop(t, Q.ex + 0.1), () => {
            box(-134, -58, 268, 116, 24, IVORY);
            words("Do Not Answer", -112, -16, 27, { align: "left", o: 0.6 });
            words("hey stranger", -112, 30, 38, { align: "left" });
          });
        });
      });
      if (!day) {
        const o = p(t, Q.ex + 0.5, 0.4);
        for (let k = 0; k < 9; k++)
          spark(
            480 + RN(k + 3) * 340,
            60 + RN(k + 20) * 290,
            34,
            o * Math.abs(Math.sin(t * 3 + k)),
          );
        heart(640, 210, 74 * (1 + 0.07 * Math.sin(t * 6)), "#d8365d", o);
        const c = p(t, Q.fate, 0.25);
        if (c)
          path(
            [
              [540, 110],
              [540 + 200 * c, 110 + 200 * c],
            ],
            22,
            DARK,
          );
      } else
        at2(
          630,
          220,
          day,
          () => {
            box(-160, -160, 320, 336, 22, "rgba(20,8,40,.4)");
            box(-168, -168, 320, 336, 22, IVORY);
            box(-168, -168, 320, 92, [22, 22, 0, 0], "#d8263d");
            for (const x of [-90, 74]) box(x, -190, 16, 50, 8, DARK);
            words("TUE", -8, 56, 136);
            words("again", -8, 122, 44, { fill: "#d8263d" });
          },
          0.04,
        );
    },
    // VI: the lineup
    (t) => {
      const you = out(p(t, Q.some - 0.1, 0.35));
      for (let k = 0; k < 6; k++) box(0, 40 + k * 64, W, 4, 0, "#3a1a66", 0.35);
      ["6\u2032", "5\u2032", "4\u2032"].forEach((s, k) =>
        words(s, 60, 78 + k * 128, 34, { o: 0.5 }),
      );
      const x = mix(270, 640, you),
        l = g.createLinearGradient(0, 0, 0, H);
      l.addColorStop(0, "rgba(255,250,220,.95)");
      l.addColorStop(1, "rgba(255,250,220,.15)");
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(x - 40, 0);
      g.lineTo(x + 40, 0);
      g.lineTo(x + 180, H);
      g.lineTo(x - 180, H);
      g.fill();
      planet("mercury", 270, 176 + Math.sin(t * 2.4) * 6, 100, {
        o: mix(1, 0.75, you),
      });
      const sign = (cx, y, s, c) => {
        box(cx - 128, y - 38, 256, 76, 8, DARK);
        words(s, cx, y + 16, 44, { fill: c, max: 230 });
      };
      sign(270, 338, "MERCURY", IVORY);
      person(640, 440, { hair: "bob", s: 1.2, l: [-76, -100], r: [76, -100] });
      if (you)
        at2(640, 338, pop(t, Q.some), () => sign(0, 0, "YOU", "#ffcf5a"));
    },
  ];

  // A gold-framed card that turns over into place
  function card(t, s, k) {
    const x = 540 - W / 2,
      y = 196,
      z = Math.max(0.02, out(p(t, s, 0.32))),
      [a, b] = RULES[k][6];
    g.save();
    g.translate(540, 0);
    g.scale(z, 1);
    g.translate(-540, 0);
    g.save();
    g.shadowColor = a;
    g.shadowBlur = 80;
    box(x - 22, y - 22, W + 44, H + 44, 30, "#160a2a");
    g.restore();
    g.strokeStyle = GOLD;
    for (const [d, w] of [
      [22, 6],
      [8, 3],
    ]) {
      g.lineWidth = w;
      g.beginPath();
      g.roundRect(x - d, y - d, W + 2 * d, H + 2 * d, d + 8);
      g.stroke();
    }
    g.beginPath();
    g.roundRect(x, y, W, H, 10);
    g.clip();
    const l = g.createRadialGradient(540, y + 90, 20, 540, y + H / 2, W * 0.62);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.fillRect(x, y, W, H);
    // rays, as on an old card
    g.save();
    g.translate(540, y + H / 2);
    g.rotate(-t * 0.08);
    g.fillStyle = "rgba(255,255,255,.07)";
    for (let i = 0; i < 16; i++) {
      g.rotate(Math.PI / 8);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(700, -60);
      g.lineTo(700, 60);
      g.fill();
    }
    g.restore();
    g.translate(x, y);
    CARD[k](t);
    g.restore();
    for (const [cx, cy] of [
      [x - 16, y - 16],
      [x + W + 16, y - 16],
      [x - 16, y + H + 16],
      [x + W + 16, y + H + 16],
    ])
      spark(540 + (cx - 540) * z, cy, 34, 1, GOLD);
  }

  // The year as a ring, with the real retrogrades of one year lit
  function year(t, s) {
    back(t);
    const cx = 540,
      cy = 690,
      R = 450 * mix(0.88, 1, out(p(t, s, 0.5))),
      a = (f) => f * Math.PI * 2 - Math.PI / 2;
    arc(cx, cy, R, 4, GOLD);
    arc(cx, cy, R * 0.8, 3, GOLD);
    for (let k = 0; k < 12; k++) {
      const u = a(k / 12),
        m = a((k + 0.5) / 12);
      line(
        [cx + Math.cos(u) * R * 0.8, cy + Math.sin(u) * R * 0.8],
        [cx + Math.cos(u) * R, cy + Math.sin(u) * R],
        3,
        GOLD,
        0.8,
      );
      text(
        "JFMAMJJASOND"[k],
        cx + Math.cos(m) * R * 0.9,
        cy + Math.sin(m) * R * 0.9 + 16,
        46,
        {
          font: UI,
          fill: GOLD,
        },
      );
    }
    MERCURY.retrogrades.forEach((r, k) => {
      const c = out(p(t, Q.three - 0.1 + k * 0.2, 0.3));
      if (!c) return;
      g.save();
      g.strokeStyle = ROSE;
      g.shadowColor = ROSE;
      g.shadowBlur = 50;
      g.lineWidth = R * 0.2;
      g.globalAlpha = 0.85;
      g.beginPath();
      g.arc(cx, cy, R * 0.9, a(mix(r.b, r.a, c)), a(r.b));
      g.stroke();
      g.restore();
      const m = a((r.a + r.b) / 2);
      planet(
        "mercury",
        cx + Math.cos(m) * R * 0.9,
        cy + Math.sin(m) * R * 0.9,
        50 * pop(t, Q.three - 0.05 + k * 0.2),
      );
    });
    const r = R * 0.7,
      size = r * 2 * 1.5;
    daisy(cx - size / 2, cy - size * 0.385, size, { circle: [cx, cy, r] });
    arc(cx, cy, r, 7, GOLD);
    text("It happens", 540, 1310, 104, inn(t, s, 0.12));
    ital("about three times a year.", 540, 1440, 120, {
      ...inn(t, Q.three - 0.1, 0.15),
      fill: GOLD,
    });
  }

  // Mercury's path against the stars, from mercury.json; east is left, as we see it. Height is stretched.
  const P = MERCURY.path,
    lons = P.map((q) => q.lon),
    lats = P.map((q) => q.lat),
    lo = Math.min(...lons),
    hi = Math.max(...lons),
    la = Math.min(...lats),
    lb = Math.max(...lats);
  const spot = (i) => {
    const k = Math.min(P.length - 2, Math.floor(i)),
      f = i - k;
    return [
      940 - ((mix(lons[k], lons[k + 1], f) - lo) / (hi - lo)) * 800,
      610 - ((mix(lats[k], lats[k + 1], f) - la) / (lb - la)) * 400,
    ];
  };
  function loop(t, s) {
    back(t);
    wide(t, s);
    label("MERCURY, SEEN FROM EARTH", 540, 116, 34, { o: p(t, s, 0.2) });
    const n = (P.length - 1) * p(t, s + 0.1, 3.3);
    for (const [w, o] of [
      [26, 0.16],
      [8, 1],
    ])
      for (let i = 0; i < n; i++)
        line(spot(i), spot(Math.min(n, i + 1)), w, P[i].retro ? ROSE : GOLD, o);
    const q = spot(Math.min(n, P.length - 1.001));
    const on = P[Math.floor(Math.min(n, P.length - 1))].retro;
    planet("mercury", ...q, 46, { glow: 1 });
    if (on) label("\u201CBACKWARDS\u201D", 408, 400, 32, { fill: ROSE });
    text("It just looks that way.", 540, 738, 84, inn(t, Q.just - 0.05, 0.12));
    ital("Relatable.", 540, 840 + lift(t, Q.relatable), 116, {
      ...inn(t, Q.relatable - 0.05, 0.12),
      fill: GOLD,
    });
  }
  // A rewinding tape: the picture tears sideways for a moment on each cut
  function rewind(t, s) {
    const c = 1 - (t - s) / 0.2;
    if (c <= 0 || !s) return;
    const n = Math.floor(t * 30);
    for (let k = 0; k < 16; k++) {
      const y = RN(k + n * 7) * 1880,
        h = 14 + RN(k + n * 3) * 70,
        d = (RN(k * 5 + n) - 0.5) * 260 * c;
      g.drawImage(g.canvas, 0, y, 1080, h, d, y, 1080, h);
    }
    g.save();
    g.globalAlpha = 0.9 * c;
    g.fillStyle = PALE;
    for (const x of [560, 440]) {
      g.beginPath();
      g.moveTo(x + 90, 560);
      g.lineTo(x - 20, 640);
      g.lineTo(x + 90, 720);
      g.fill();
    }
    g.restore();
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      text("Mercury", 540, 1330, 190);
      ital("Retrograde.", 540, 1500, 180, { fill: GOLD });
    } else if (k === 1) year(t, s);
    else if (k === 2) {
      back(t);
      close(t, s);
      if (t < Q.im - E) {
        text("You act surprised", 540, 1320, 124, inn(t, s, 0.1));
        ital("every time.", 540, 1475 + lift(t, Q.every), 170, {
          ...inn(t, Q.every - 0.05, 0.12),
          fill: GOLD,
        });
      } else {
        ital("I\u2019m Daisy.", 540, 1310 + lift(t, Q.im), 120, {
          ...inn(t, Q.im - 0.05, 0.15),
          fill: GOLD,
        });
        text(
          "These are the rules.",
          540,
          1465 + lift(t, Q.these),
          124,
          inn(t, Q.these - 0.05, 0.15),
        );
      }
    } else if (k === 3) loop(t, s);
    else if (k <= 9) {
      const i = k - 4,
        [head, , a, at, b, bt] = RULES[i];
      back(t);
      wide(t, i % 2 ? s - 5 : s);
      ital(head, 540, 134, 116, { fill: GOLD, ...inn(t, s, 0.1) });
      for (const d of [-1, 1]) {
        line([540 + d * 290, 102], [540 + d * 470, 102], 3, GOLD, 0.7);
        spark(540 + d * 290, 102, 20, 1, GOLD);
      }
      card(t, s, i);
      text(a, 540, 738, 74, inn(t, Q[at] - 0.05, 0.12));
      if (i === 4) {
        ital(
          t < Q.tuesday - 0.05
            ? "That\u2019s not fate."
            : "That\u2019s Tuesday.",
          540,
          838,
          108,
          {
            ...inn(t, Q.fate - 0.05, 0.12),
            fill: GOLD,
          },
        );
      } else
        ital(b, 540, 836 + lift(t, Q[bt]), 104, {
          ...inn(t, Q[bt] - 0.05, 0.12),
          fill: GOLD,
        });
    } else if (k === 10) {
      back(t);
      wide(t, s);
      label("THREE WEEKS", 540, 130, 40);
      for (let i = 0; i < 21; i++) {
        const x = 156 + (i % 7) * 128,
          y = 250 + Math.floor(i / 7) * 150,
          on = pop(t, s + 0.1 + i * 0.055);
        arc(x, y, 50, 3, GOLD, 0.5);
        if (on)
          planet(i === 20 ? "sun" : "mercury", x, y, 50 * on, {
            glow: i === 20 ? 1 : 0,
          });
      }
      text("It lasts about three weeks.", 540, 738, 80, inn(t, s, 0.12));
      ital("You\u2019ll live.", 540, 840 + lift(t, Q.live), 116, {
        ...inn(t, Q.live - 0.05, 0.12),
        fill: GOLD,
      });
    } else
      ending(t, s, {
        says: "See where Mercury is.",
        tag: "THERE IT IS",
        dim: (n) => (n === "mercury" ? 1 : 0.3),
      });
    rewind(t, s);
  }
  return {
    CUT,
    scene,
    cover: ["THE RULES", "Mercury Retrograde", "According to Daisy", 1550],
    smile: 46.1,
  };
}

const MERCURY = JSON.parse(
  fs.readFileSync(
    new URL("../posts/daisy-mercury-rules/mercury.json", import.meta.url),
    "utf8",
  ),
);
await daisyVideo({
  post: "daisy-mercury-rules",
  film,
  data: { MERCURY },
  sound(fx, Q) {
    fx.boom(Q.retro, false);
    for (const c of "happens you loop r1 r2 r3 r4 r5 r6 lasts see".split(" "))
      fx.whoosh(Q[c] - 0.2, 0.36, 0.26);
    for (let k = 0; k < 3; k++) fx.snap(Q.three - 0.05 + k * 0.2, 0.3);
    for (const c of "back wait going tiny ex tuesday some live".split(" "))
      fx.snap(Q[c], 0.3);
    for (let k = 0; k < 4; k++) fx.snap(Q.train + 0.18 + k * 0.17, 0.3);
    fx.chime(Q.relatable, 0.03);
    fx.boom(Q.some, false);
    fx.chime(Q.atlas, 0.035);
  },
});
