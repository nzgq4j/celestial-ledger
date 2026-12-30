// "Daisy Reads Your Moon Sign" (evergreen): the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// An apartment building at night: twelve windows, one Moon sign in each, and Daisy as the full Moon looking in.
// The closing chart is the example in sky.json, with its Moon lit.
// Usage: node docs/social/tiktok/tools/video-daisy-moon-signs.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q */
function film() {
  // name, first word, setup line and its mark, punchline and its mark
  const SIGNS = [
    [
      "Aries",
      "aries",
      "Angry for four minutes.",
      "angry",
      "Then hungry.",
      "hungry",
    ],
    [
      "Taurus",
      "taurus",
      "Canceled plans.",
      "canceled",
      "Never been happier.",
      "happier",
    ],
    [
      "Gemini",
      "gemini",
      "Rehearsed the argument.",
      "rehearsed",
      "Won it.",
      "won",
    ],
    [
      "Cancer",
      "cancer",
      "Kept the birthday card.",
      "kept",
      "From 2009.",
      "y2009",
    ],
    ["Leo", "leo", "Gave a speech.", "speech", "To the dog.", "dog"],
    [
      "Virgo",
      "virgo",
      "Cleaned the kitchen.",
      "cleaned",
      "It wasn\u2019t about the kitchen.",
      "wasnt",
    ],
    [
      "Libra",
      "libra",
      "Wrote \u201Cno worries!\u201D",
      "wrote",
      "Had worries.",
      "had",
    ],
    [
      "Scorpio",
      "scorpio",
      "Said \u201CI\u2019m fine.\u201D",
      "said",
      "Started a file.",
      "file",
    ],
    [
      "Sagittarius",
      "sag",
      "Felt a feeling.",
      "felt",
      "Booked a flight.",
      "booked",
    ],
    [
      "Capricorn",
      "cap",
      "Scheduled a cry.",
      "scheduled",
      "Thursday, at four.",
      "thursday",
    ],
    ["Aquarius", "aqua", "Had an emotion.", "emotion", "Took notes.", "notes"],
    [
      "Pisces",
      "pisces",
      "Cried at a commercial.",
      "cried",
      "For tires.",
      "tires",
    ],
  ];
  // fire, earth, air, water: the light in the window
  const TONE = [
    ["#ffb27a", "#b8402f"],
    ["#b9dc8f", "#3b7a55"],
    ["#ffe3a0", "#cf8a2c"],
    ["#a9c6ff", "#4a57bd"],
  ];
  const CUT = [0, Q.was, ...SIGNS.map((s) => Q[s[1]]), Q.see].map((x) =>
    Math.max(0, x - E),
  );
  const DARK = "#1a0b2c",
    UI = "700 {}px 'Work Sans'",
    W = 840,
    H = 410;
  const pop = (t, at) => {
    const x = p(t, at, 0.24);
    return x && 0.7 + 0.3 * x + 0.25 * Math.sin(x * Math.PI) * (1 - x);
  };
  const circle = (x, y, r, c, o = 1) => {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  const box = (x, y, w, h, r, c, o = 1) => {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
    g.restore();
  };
  const path = (pts, w, c) => {
    g.save();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.stroke();
    g.restore();
  };
  // runs a drawing scaled about a point, for things that pop in
  const at2 = (x, y, z, f, rot = 0) => {
    if (!z) return;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(z, z);
    f();
    g.restore();
  };
  const words = (s, x, y, size, more = {}) =>
    text(s, x, y, size, { font: UI, shadow: 0, fill: DARK, ...more });
  function heart(x, y, s, c = "#d8365d", o = 1) {
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0.9);
    g.bezierCurveTo(-1.5, -0.1, -0.9, -1.1, 0, -0.45);
    g.bezierCurveTo(0.9, -1.1, 1.5, -0.1, 0, 0.9);
    g.fill();
    g.restore();
  }
  function spark(x, y, r, o = 1, c = PALE) {
    g.save();
    g.globalAlpha *= o;
    g.fillStyle = c;
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        d = k % 2 ? r * 0.28 : r;
      g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.fill();
    g.restore();
  }
  function tear(x, y, s) {
    g.fillStyle = "#e6f1ff";
    g.beginPath();
    g.moveTo(x, y - s * 1.5);
    g.quadraticCurveTo(x + s * 1.2, y, x, y + s * 0.6);
    g.quadraticCurveTo(x - s * 1.2, y, x, y - s * 1.5);
    g.fill();
  }
  function bubble(x, y, s, size, tail = -1) {
    g.font = UI.replace("{}", size);
    const w = g.measureText(s).width + size * 1.3,
      h = size * 1.8;
    box(-w / 2 + x, y - h / 2, w, h, h / 2, IVORY);
    g.fillStyle = IVORY;
    g.beginPath();
    g.moveTo(x + tail * w * 0.22, y + h * 0.35);
    g.lineTo(x + tail * w * 0.42, y + h * 0.85);
    g.lineTo(x + tail * w * 0.38, y + h * 0.2);
    g.fill();
    words(s, x, y + size * 0.35, size);
  }
  // A silhouette standing behind the sill. Hands are given from the feet up, relative to the person.
  function person(
    x,
    y,
    {
      s = 1,
      l = [-70, -70],
      r = [70, -70],
      hair = "bob",
      tilt = 0,
      sit = 0,
    } = {},
  ) {
    g.save();
    g.translate(x, y + sit);
    g.scale(s, s);
    g.fillStyle = DARK;
    g.beginPath();
    g.moveTo(-58, 40);
    g.lineTo(-62, -150);
    g.quadraticCurveTo(-60, -196, -18, -200);
    g.lineTo(18, -200);
    g.quadraticCurveTo(60, -196, 62, -150);
    g.lineTo(58, 40);
    g.fill();
    for (const [d, h] of [
      [-1, l],
      [1, r],
    ]) {
      const a = [d * 48, -172],
        m = [(a[0] + h[0]) / 2 + d * 24, (a[1] + h[1]) / 2 + 22];
      path([a, m, h], 27, DARK);
      circle(h[0], h[1], 16, DARK);
    }
    g.translate(0, -205);
    g.rotate(tilt);
    box(-13, -22, 26, 40, 8, DARK);
    g.beginPath();
    g.ellipse(0, -52, 36, 42, 0, 0, Math.PI * 2);
    g.fill();
    if (hair === "bob") box(-45, -100, 90, 82, 38, DARK);
    if (hair === "bun") {
      circle(0, -108, 21, DARK);
      box(-39, -97, 78, 48, 30, DARK);
    }
    if (hair === "long") box(-47, -100, 94, 130, 40, DARK);
    if (hair === "curly")
      for (let k = 0; k < 9; k++)
        circle(
          Math.cos(Math.PI * (1 + k / 8)) * 40,
          -62 + Math.sin(Math.PI * (1 + k / 8)) * 38,
          19,
          DARK,
        );
    if (hair === "short") box(-40, -101, 80, 42, 24, DARK);
    g.restore();
  }
  function sofa(x, y, w) {
    box(x, y - 190, w, 200, 46, "#3a1d55");
    box(x - 34, y - 120, 80, 170, 34, "#2c1444");
    box(x + w - 46, y - 120, 80, 170, 34, "#2c1444");
  }

  // Each room is drawn in its own window: 840 wide, 410 tall, floor at the bottom edge.
  const ROOM = [
    // Aries: four minutes of steam, then pizza
    (t) => {
      const fed = t >= Q.hungry - 0.05,
        q = p(t, Q.angry - 0.3, Q.hungry - Q.angry + 0.2),
        shake = fed ? 0 : Math.sin(t * 46) * 4;
      if (fed) {
        const f = out(p(t, Q.hungry - 0.05, 0.25));
        box(580, 40, 200, 400, 18, "#2c1444");
        box(592, 52, 176, 380, 12, "#fff7dc", f);
        const l = g.createLinearGradient(592, 0, 250, 0);
        l.addColorStop(0, `rgba(255,248,220,${0.75 * f})`);
        l.addColorStop(1, "rgba(255,248,220,0)");
        g.fillStyle = l;
        g.fillRect(200, 0, 392, 410);
        for (const y of [150, 260]) box(592, y, 176, 8, 0, "#c9b48a", f);
        circle(640, 126, 22, "#c93a3a", f);
        box(686, 92, 36, 58, 8, "#4b8f5a", f);
        box(620, 206, 110, 54, 10, "#d9962f", f);
      } else box(580, 40, 200, 400, 18, "#2c1444");
      person(330 + shake, 430, {
        hair: "short",
        s: 1.15,
        l: fed ? [-30, -60] : [-92, -95],
        r: fed ? [96, -196] : [92, -95],
      });
      if (fed) {
        at2(452, 196, pop(t, Q.hungry), () => {
          g.fillStyle = "#ffcf5a";
          g.beginPath();
          g.moveTo(-10, 66);
          g.lineTo(-56, -46);
          g.lineTo(46, -46);
          g.fill();
          box(-62, -62, 114, 24, 12, "#b8692c");
          for (const [a, b] of [
            [-24, -18],
            [16, -12],
            [-10, 20],
          ])
            circle(a, b, 11, "#c93a3a");
        });
      } else
        for (let k = 0; k < 8; k++) {
          const c = (t * 1.5 + k / 8) % 1,
            d = k % 2 ? 1 : -1;
          circle(
            330 + d * (54 + c * 100),
            130 - c * 90,
            12 + c * 24,
            IVORY,
            0.85 * (1 - c),
          );
        }
      const left = Math.round(240 * (1 - q));
      box(66, 34, 190, 84, 16, DARK);
      words(
        `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
        161,
        97,
        58,
        {
          fill: fed ? "#9be08a" : "#ff8a5c",
        },
      );
    },
    // Taurus: the sofa wins
    (t) => {
      sofa(150, 420, 540);
      const joy = t >= Q.happier - 0.05;
      person(410, 402, {
        hair: "long",
        s: 1,
        l: [-54, -80],
        r: joy ? [24, -150] : [54, -80],
      });
      box(210, 292, 420, 180, 50, "#7fb58a");
      for (let k = 0; k < 7; k++)
        box(234 + k * 56, 292, 16, 180, 0, "#5f9670", 0.8);
      g.fillStyle = IVORY;
      g.beginPath();
      g.moveTo(330, 286);
      g.lineTo(490, 286);
      g.lineTo(468, 370);
      g.lineTo(352, 370);
      g.fill();
      for (let k = 0; k < 9; k++)
        circle(346 + k * 16, 282 - (k % 3) * 9, 14, "#ffe9a8");
      at2(420, 48, pop(t, Q.canceled - 0.05), () => {
        box(-250, -38, 500, 76, 24, IVORY);
        words("tonight: canceled", -20, 14, 40);
        path(
          [
            [186, -2],
            [200, 12],
            [224, -16],
          ],
          9,
          "#2f7d57",
        );
      });
      if (joy)
        for (let k = 0; k < 7; k++) {
          const c = ((t - Q.happier) * 0.75 + k * 0.29) % 1;
          if (t - Q.happier > k * 0.06)
            heart(
              140 + k * 94 + Math.sin(t * 3 + k) * 12,
              300 - c * 230,
              25,
              "#d8365d",
              1 - c,
            );
        }
    },
    // Gemini: against the mirror
    (t) => {
      const won = t >= Q.won - 0.05,
        up = won ? out(p(t, Q.won - 0.05, 0.2)) : 0,
        w = Math.sin(t * 9) * 18;
      box(480, 26, 300, 420, 150, "#6d3f14");
      g.save();
      g.beginPath();
      g.roundRect(498, 44, 264, 420, 132);
      g.clip();
      g.fillStyle = "#fff3cf";
      g.fillRect(480, 0, 320, 460);
      g.globalAlpha = 0.72;
      person(630, 440 + up * 34, {
        hair: "curly",
        s: 0.95,
        tilt: up * 0.35,
        l: won ? [-62, -50] : [-104, -170 - w],
        r: [62, -50],
      });
      g.restore();
      person(270, 440, {
        hair: "curly",
        s: 1.1,
        l: mixPt([-70, -60], [-104, -318], up),
        r: won ? mixPt([104, -170], [104, -318], up) : [112, -170 + w],
      });
      if (!won) {
        at2(430, 70, pop(t, Q.rehearsed - 0.05), () =>
          bubble(0, 0, "AND another thing", 34),
        );
      } else {
        for (let k = 0; k < 26; k++) {
          const c = t - Q.won;
          box(
            40 + RN(k) * 440,
            -30 + RN(k + 40) * 160 + c * (260 + RN(k + 9) * 160),
            16,
            26,
            4,
            ["#c93a3a", "#4a5fd0", "#fffaf0", "#7a3fb0"][k % 4],
          );
        }
      }
    },
    // Cancer: the box of everything
    (t) => {
      person(230, 440, {
        hair: "bun",
        s: 1.05,
        tilt: 0.12,
        l: [-30, -110],
        r: [140, -190],
      });
      box(20, 300, 150, 140, 12, "#6d4a8f");
      box(8, 284, 174, 34, 10, "#8a63b0");
      for (let k = 0; k < 3; k++)
        box(
          36 + k * 40,
          232 + (k % 2) * 18,
          46,
          60,
          5,
          [IVORY, "#ffd3de", "#ffe9a8"][k],
        );
      at2(
        560,
        206,
        pop(t, Q.kept - 0.05),
        () => {
          box(-180, -160, 360, 330, 14, "rgba(20,8,40,.35)");
          box(-188, -170, 360, 330, 14, IVORY);
          box(-174, -156, 332, 302, 10, "#ffd3de");
          words("Happy Birthday!", -8, -100, 36, { fill: "#8a2c55" });
          box(-98, 10, 180, 84, 14, "#8a2c55");
          box(-98, 10, 180, 30, 14, IVORY);
          for (let k = 0; k < 3; k++) {
            box(-62 + k * 50, -36, 12, 46, 3, "#4a5fd0");
            circle(-56 + k * 50, -48 + Math.sin(t * 14 + k) * 2, 9, "#ffb02e");
          }
          heart(-8, 122, 16);
        },
        -0.05,
      );
      at2(
        690,
        316,
        pop(t, Q.y2009 + 0.1),
        () => {
          box(-104, -48, 208, 96, 18, "#c93a3a");
          words("2009", 0, 25, 70, { fill: IVORY });
        },
        0.12,
      );
    },
    // Leo: an audience of one
    (t) => {
      const l = g.createLinearGradient(0, 0, 0, 410);
      l.addColorStop(0, "rgba(255,250,220,.9)");
      l.addColorStop(1, "rgba(255,250,220,.25)");
      g.fillStyle = l;
      g.beginPath();
      g.moveTo(220, 0);
      g.lineTo(320, 0);
      g.lineTo(470, 410);
      g.lineTo(70, 410);
      g.fill();
      const w = Math.sin(t * 5) * 22;
      person(270, 390, {
        hair: "curly",
        s: 1.02,
        l: [-140, -205 + w],
        r: [140, -215 - w],
      });
      box(170, 372, 200, 60, 8, "#5a1d2b");
      const d = out(p(t, Q.dog - 0.08, 0.3));
      if (d) {
        g.save();
        g.translate(640, 420 + (1 - d) * 240);
        const wag = Math.sin(t * 16) * 0.35;
        path(
          [
            [62, -34],
            [112, -74 - wag * 60],
          ],
          20,
          DARK,
        );
        g.fillStyle = DARK;
        g.beginPath();
        g.ellipse(14, -58, 66, 84, 0.18, 0, Math.PI * 2);
        g.fill();
        box(-46, -90, 28, 100, 12, DARK);
        g.translate(-34, -160);
        g.rotate(-0.16 + 0.1 * Math.sin(t * 2.2));
        g.beginPath();
        g.ellipse(0, 0, 50, 44, 0, 0, Math.PI * 2);
        g.fill();
        box(-86, -8, 66, 36, 17, DARK);
        for (const e of [-26, 32]) {
          g.beginPath();
          g.ellipse(e, -34, 17, 38, e < 0 ? -0.35 : 0.4, 0, Math.PI * 2);
          g.fill();
        }
        circle(-18, -8, 7, PALE);
        circle(-84, 0, 8, "#5a1d2b");
        g.restore();
      }
    },
    // Virgo: the counter has never been cleaner
    (t) => {
      const deep = t >= Q.wasnt - 0.05,
        w = Math.sin(t * (deep ? 26 : 13)) * 62;
      for (let k = 0; k < 3; k++)
        box(70 + k * 90, 40, 78, 110, 8, "#2f5d47", 0.8);
      person(400, 400, {
        hair: "bun",
        s: 1.05,
        tilt: deep ? 0.1 : 0,
        l: [-88, -76],
        r: [128 + w, -84],
      });
      box(0, 318, 840, 100, 0, "#24463a");
      box(0, 306, 840, 22, 4, "#e6f3dc");
      box(500 + w, 282, 78, 28, 10, "#ffd98a");
      for (let k = 0; k < 7; k++)
        spark(
          70 + k * 116,
          300 - (k % 3) * 22,
          26,
          Math.max(0, Math.sin(t * 5 + k * 1.7)),
        );
      if (deep) {
        circle(478, 122, 9, IVORY, p(t, Q.wasnt, 0.1));
        circle(506, 98, 15, IVORY, p(t, Q.wasnt + 0.05, 0.1));
        at2(630, 92, pop(t, Q.wasnt + 0.12), () => {
          for (const [a, b, r] of [
            [-60, 6, 52],
            [0, -14, 66],
            [62, 6, 54],
            [0, 26, 56],
          ])
            circle(a, b, r, IVORY);
          heart(0, 4, 46);
          path(
            [
              [4, -22],
              [-10, -4],
              [10, 10],
              [-2, 34],
            ],
            7,
            IVORY,
          );
        });
      }
    },
    // Libra: the message and the rest of the evening
    (t) => {
      const bad = t >= Q.had - 0.05;
      person(420, 440, {
        hair: "long",
        s: 1.12,
        tilt: bad ? 0.14 : -0.06,
        l: bad ? [-44, -252] : [-20, -140],
        r: bad ? [44, -252] : [24, -140],
      });
      if (!bad) box(388, 236, 64, 92, 12, IVORY);
      at2(640, 76, pop(t, Q.wrote + 0.35), () =>
        bubble(-16, 0, "no worries!", 48),
      );
      if (bad)
        [
          "did I sound mad?",
          "why the \u201C!\u201D",
          "should I call?",
          "too casual?",
          "??",
        ].forEach((s, k) =>
          at2(
            [222, 660, 196, 662, 420][k] + Math.sin(t * 3 + k) * 6,
            [92, 196, 226, 312, 34][k],
            pop(t, Q.had + k * 0.11),
            () => {
              g.font = UI.replace("{}", 34);
              const w = g.measureText(s).width + 44;
              box(-w / 2, -32, w, 64, 32, DARK);
              words(s, 0, 12, 34, { fill: "#ffd98a" });
            },
            (k % 2 ? 1 : -1) * 0.05,
          ),
        );
    },
    // Scorpio: the wall
    (t) => {
      const on = t >= Q.file - 0.05;
      if (on) {
        g.save();
        g.translate(-28, 0);
        box(330, 26, 480, 330, 12, "#5a3a22");
        box(344, 40, 452, 302, 6, "#c79a63");
        const P = [
          [420, 110],
          [570, 84],
          [716, 130],
          [470, 262],
          [664, 270],
        ];
        const k0 = p(t, Q.file, 0.45) * 6;
        P.forEach(([x, y], k) =>
          at2(
            x,
            y,
            pop(t, Q.file + k * 0.05),
            () => {
              box(-42, -44, 84, 92, 4, IVORY);
              box(-34, -36, 68, 62, 2, "#4a57bd");
              circle(0, -14, 13, DARK);
              box(-22, 2, 44, 24, 10, DARK);
            },
            ((k % 3) - 1) * 0.08,
          ),
        );
        [
          [0, 1],
          [1, 2],
          [2, 4],
          [4, 3],
          [3, 0],
          [1, 4],
        ].forEach(([a, b], k) => {
          const c = cl(k0 - k);
          if (c)
            path(
              [P[a], [mix(P[a][0], P[b][0], c), mix(P[a][1], P[b][1], c)]].map(
                ([x, y]) => [x, y - 40],
              ),
              5,
              "#d8263d",
            );
        });
        P.forEach(([x, y]) => circle(x, y - 40, 8, "#d8263d"));
        g.restore();
      }
      person(210, 440, {
        hair: "bob",
        s: 1.12,
        l: on ? [-60, -60] : [-24, -120],
        r: on ? [140, -236] : [24, -120],
      });
      if (!on)
        at2(500, 110, pop(t, Q.said + 0.35), () =>
          bubble(0, 0, "I\u2019m fine.", 66),
        );
    },
    // Sagittarius: departures
    (t) => {
      const go = t >= Q.booked - 0.05;
      const b = 1 + 0.16 * Math.abs(Math.sin(t * 7));
      person(300, 440, {
        hair: "short",
        s: 1.1,
        tilt: go ? -0.14 : 0.1,
        l: go ? [-90, -20] : [-20, -140],
        r: go ? [118, -262] : [20, -140],
      });
      if (!go) at2(300, 296, pop(t, Q.felt - 0.05) * b, () => heart(0, 0, 44));
      else {
        box(140, 316, 110, 130, 16, "#7a2f1f");
        box(172, 292, 46, 30, 8, "#7a2f1f");
        for (const y of [350, 384]) box(140, y, 110, 8, 0, "#ffcf5a");
        const c = p(t, Q.booked - 0.05, 0.9),
          x = mix(380, 960, c),
          y = 280 - 250 * c;
        for (let k = 0; k < 14; k++) {
          const u = k / 14;
          if (u < c) circle(mix(380, 960, u), 280 - 250 * u, 6, IVORY, 0.85);
        }
        g.save();
        g.translate(x, y);
        g.rotate(-0.4);
        box(-92, -17, 184, 34, 17, IVORY);
        g.fillStyle = IVORY;
        for (const q of [
          [
            [-6, 0],
            [-58, 82],
            [-30, 82],
            [40, 0],
          ],
          [
            [-6, 0],
            [-46, -70],
            [-20, -70],
            [36, 0],
          ],
          [
            [-88, 0],
            [-112, -46],
            [-90, -46],
            [-54, 0],
          ],
        ]) {
          g.beginPath();
          q.forEach((v) => g.lineTo(...v));
          g.fill();
        }
        for (let k = 0; k < 5; k++) circle(-40 + k * 24, -4, 5, "#b8402f");
        g.restore();
      }
    },
    // Capricorn: it is on the calendar
    (t) => {
      box(70, 24, 700, 372, 22, IVORY);
      box(70, 24, 700, 66, [22, 22, 0, 0], "#2f7d57");
      ["MON", "TUE", "WED", "THU", "FRI"].forEach((d, k) => {
        words(d, 140 + k * 140, 70, 34, { fill: IVORY });
        if (k) box(70 + k * 140, 90, 3, 306, 0, "#cfc4b4");
      });
      for (let k = 1; k < 4; k++) box(70, 90 + k * 76, 700, 3, 0, "#e2d8c8");
      [
        [0, 0, 2, "gym"],
        [1, 1, 1, "taxes"],
        [2, 0, 1, "budget"],
        [4, 1, 2, "work"],
        [0, 3, 0.9, "work"],
        [3, 0, 1.2, "work"],
      ].forEach(([x, y, h, s]) => {
        box(78 + x * 140, 98 + y * 76, 126, h * 76 - 12, 10, "#b9d3bd");
        words(s, 141 + x * 140, 142 + y * 76, 30);
      });
      at2(561, 296, pop(t, Q.scheduled + 0.35), () => {
        box(-96, -58, 192, 116, 16, "#4a5fd0");
        words("CRY", 0, 2, 58, { fill: IVORY });
        words("4:00 \u2013 4:15", 0, 40, 30, { fill: IVORY });
      });
      const c = p(t, Q.thursday - 0.05, 0.35);
      if (c) {
        g.strokeStyle = "#d8263d";
        g.lineWidth = 10;
        g.lineCap = "round";
        g.beginPath();
        g.ellipse(561, 296, 124, 84, -0.05, -2, -2 + c * 6.5);
        g.stroke();
      }
    },
    // Aquarius: for science
    (t) => {
      const b = 1 + 0.12 * Math.sin(t * 7);
      box(420, 352, 400, 70, 8, "#6d3f14");
      at2(620, 230, pop(t, Q.emotion - 0.05), () => {
        g.save();
        g.globalAlpha = 0.55;
        box(-96, -120, 192, 242, 44, "#d9f3ff");
        g.restore();
        heart(0, 14 + Math.sin(t * 3) * 8, 58 * b);
        for (let k = 0; k < 5; k++) {
          const c = (t * 0.8 + k * 0.2) % 1;
          circle(-60 + k * 30, 100 - c * 190, 7, IVORY, 1 - c);
        }
        box(-104, -148, 208, 40, 12, "#6d3f14");
        path(
          [
            [-70, -70],
            [-70, 40],
          ],
          9,
          IVORY,
        );
      });
      const n = t >= Q.notes - 0.05;
      person(210, 440, {
        hair: "bun",
        s: 1.1,
        tilt: 0.1,
        l: [-6, -118],
        r: [n ? 96 + Math.sin(t * 24) * 10 : 74, -128],
      });
      circle(238, 150, 24, "#ffe3a0");
      circle(238, 150, 17, "#d9f3ff");
      at2(
        300,
        306,
        1,
        () => {
          box(-66, -80, 132, 160, 10, "#8a5a22");
          box(-56, -62, 112, 132, 4, IVORY);
          box(-24, -92, 48, 24, 6, "#cdbfe6");
          for (let k = 0; k < 5; k++) {
            const c = cl(p(t, Q.notes - 0.05, 0.75) * 5 - k);
            if (c)
              path(
                [
                  [-42, -40 + k * 22],
                  [-42 + (k === 4 ? 46 : 84) * c, -40 + k * 22],
                ],
                6,
                DARK,
              );
          }
        },
        0.08,
      );
      if (n)
        at2(400, 40, pop(t, Q.notes + 0.25), () =>
          bubble(0, 0, "fascinating.", 42),
        );
    },
    // Pisces: the tires were very brave
    (t) => {
      g.save();
      g.translate(-24, 0);
      box(440, 30, 366, 246, 18, DARK);
      box(456, 46, 334, 214, 8, "#dfeaff");
      box(600, 276, 46, 60, 0, DARK);
      box(500, 332, 246, 100, 10, "#2c1444");
      const tire = t >= Q.tires - 0.05;
      g.save();
      g.beginPath();
      g.roundRect(456, 46, 334, 214, 8);
      g.clip();
      circle(720, 96, 34, "#ffcf5a");
      g.fillStyle = "#7f9f6a";
      g.beginPath();
      g.ellipse(623, 290, 270, 100, 0, 0, Math.PI * 2);
      g.fill();
      if (tire) {
        const x = mix(420, 640, out(p(t, Q.tires - 0.05, 0.6)));
        g.translate(x, 150);
        g.rotate((x - 640) / 60);
        circle(0, 0, 66, DARK);
        for (let k = 0; k < 16; k++) {
          g.save();
          g.rotate((k * Math.PI) / 8);
          box(-6, -73, 12, 16, 3, DARK);
          g.restore();
        }
        circle(0, 0, 38, "#cdbfe6");
        for (let k = 0; k < 5; k++)
          path(
            [
              [0, 0],
              [Math.cos(k * 1.2566) * 32, Math.sin(k * 1.2566) * 32],
            ],
            9,
            DARK,
          );
        circle(0, 0, 11, DARK);
      } else heart(623, 150, 46 * (1 + 0.1 * Math.sin(t * 6)));
      g.restore();
      g.restore();
      sofa(60, 430, 300);
      person(210, 440, {
        hair: "long",
        s: 1.05,
        tilt: 0.12,
        l: [-60, -60],
        r: [40, -218],
      });
      box(228, 196, 52, 44, 10, IVORY);
      for (let k = 0; k < 6; k++) {
        const c = ((t - Q.cried) * 1.3 + k / 6) % 1;
        if (t > Q.cried - 0.05) {
          g.save();
          g.globalAlpha = 1 - c * 0.7;
          tear(
            210 + (k % 2 ? 62 : -54) + (k % 2 ? 1 : -1) * c * 40,
            150 + c * 190,
            15,
          );
          g.restore();
        }
      }
    },
  ];
  const mixPt = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

  function bricks(y0, y1, o) {
    g.save();
    for (let r = 0; r * 44 < y1 - y0; r++)
      for (let c = -1; c < 10; c++) {
        const y = y0 + r * 44;
        g.globalAlpha = o * (0.45 + 0.55 * RN(r * 13 + c)) * cl((y1 - y) / 260);
        g.fillStyle = "#5a2f78";
        g.fillRect(c * 124 + (r % 2 ? 62 : 0), y, 118, 38);
      }
    g.restore();
  }
  // The lit window, its curtains and its sill
  function lit(t, s, i, x, y) {
    const [a, b] = TONE[i % 4],
      on = Math.min(
        1,
        p(t, s, 0.1) * (t - s > 0.12 && t - s < 0.18 ? 0.45 : 1),
      );
    g.save();
    g.shadowColor = a;
    g.shadowBlur = 110 * on;
    box(x - 18, y - 18, W + 36, H + 36, 20, "#f0dcb8");
    g.restore();
    g.save();
    g.beginPath();
    g.roundRect(x, y, W, H, 8);
    g.clip();
    g.fillStyle = DARK;
    g.fillRect(x, y, W, H);
    g.globalAlpha = on;
    const l = g.createRadialGradient(
      x + W / 2,
      y + 60,
      20,
      x + W / 2,
      y + H / 2,
      W * 0.62,
    );
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.fillRect(x, y, W, H);
    g.translate(x, y);
    ROOM[i](t);
    // the curtains draw back
    const c = 46 + 380 * (1 - out(p(t, s, 0.4)));
    for (const d of [0, 1]) {
      g.save();
      if (d) {
        g.translate(W, 0);
        g.scale(-1, 1);
      }
      const f = g.createLinearGradient(0, 0, c, 0);
      for (let k = 0; k <= 6; k++)
        f.addColorStop(k / 6, k % 2 ? "#5b2a86" : "#34134f");
      g.fillStyle = f;
      g.fillRect(0, 0, c, H);
      g.restore();
    }
    g.restore();
    box(x - 40, y + H + 14, W + 80, 26, 8, "#d8bd8c");
  }
  function disc(i, x, y, r) {
    if (r <= 0) return;
    const l = g.createLinearGradient(x, y - r, x, y + r);
    l.addColorStop(0, TONE[i % 4][0]);
    l.addColorStop(1, TONE[i % 4][1]);
    circle(x, y, r, l);
    arc(x, y, r, 4, PALE);
    g.save();
    g.fillStyle = IVORY;
    g.font = `${r * 1.2}px Sym`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(`${String.fromCharCode(0x2648 + i)}\uFE0E`, x, y + r * 0.06);
    g.restore();
  }
  // The building, with Daisy as the full Moon above it
  function building(t, s) {
    back(t);
    const u = out(p(t, s, 0.5)),
      cy = 450,
      r = 330 * mix(0.9, 1, u);
    const h = g.createRadialGradient(540, cy, r * 0.9, 540, cy, r * 1.9);
    h.addColorStop(0, "rgba(255,243,214,.6)");
    h.addColorStop(1, "rgba(255,243,214,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 1080, 1300);
    const size = r * 2 * 1.5;
    daisy(540 - size / 2, cy - size * 0.385, size, { circle: [540, cy, r] });
    arc(540, cy, r, 6, PALE);
    const y0 = 985 + (1 - u) * 90;
    box(70, y0, 940, 1200, 0, "#170a2b");
    box(40, y0 - 30, 1000, 46, 6, "#2f1650");
    for (let k = 0; k < 12; k++) {
      const x = 130 + (k % 4) * 218,
        y = y0 + 70 + Math.floor(k / 4) * 262,
        o = p(t, s + 0.12 + RN(k + 2) * 0.55, 0.08);
      box(x - 8, y - 8, 182, 206, 8, "#3d2160");
      box(x, y, 166, 190, 4, "#0e0619");
      if (o) {
        g.save();
        g.globalAlpha = o;
        g.shadowColor = TONE[k % 4][0];
        g.shadowBlur = 50;
        const l = g.createLinearGradient(0, y, 0, y + 190);
        l.addColorStop(0, TONE[k % 4][0]);
        l.addColorStop(1, TONE[k % 4][1]);
        box(x, y, 166, 190, 4, l);
        g.restore();
        g.save();
        g.globalAlpha = o * 0.9;
        g.fillStyle = DARK;
        g.font = "104px Sym";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(`${String.fromCharCode(0x2648 + k)}\uFE0E`, x + 83, y + 98);
        g.restore();
      }
    }
    ital("I was watching.", 540, 912, 140, {
      ...inn(t, Q.was - 0.05, 0.12),
      fill: GOLD,
    });
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      if (t < Q.im - E) {
        text("Your Moon sign", 540, 1290, 132);
        text("is how you act", 540, 1405, 104);
        ital("when nobody\u2019s watching.", 540, 1530, 118, { fill: GOLD });
      } else
        ital("I\u2019m Daisy.", 540, 1400 + lift(t, Q.im), 160, {
          ...inn(t, Q.im - 0.05, 0.15),
          fill: GOLD,
        });
    } else if (k === 1) building(t, s);
    else if (k <= 13) {
      const i = k - 2,
        [name, , a, at, b, bt] = SIGNS[i];
      back(t);
      bricks(0, 1000, 0.5);
      wide(t, i % 2 ? s - 5 : s);
      lit(t, s, i, 120, 206);
      disc(i, 118, 104, 54 * pop(t, s));
      text(`${name} Moon`, 196, 134, 100, {
        align: "left",
        max: 650,
        ...inn(t, s, 0.1),
      });
      label(`${k - 1} / 12`, 1000, 126, 30, { align: "right", o: 0.8 });
      text(a, 540, 738, 74, inn(t, Q[at] - 0.05, 0.12));
      ital(b, 540, 834 + lift(t, Q[bt]), 104, {
        ...inn(t, Q[bt] - 0.05, 0.12),
        fill: GOLD,
      });
    } else
      ending(t, s, {
        says: "Find your Moon.",
        tag: "WHERE WAS YOUR MOON?",
        dim: (n) => (n === "moon" ? 1 : 0.3),
      });
  }
  return {
    CUT,
    scene,
    cover: ["ALL 12 SIGNS", "Your Moon Sign", "According to Daisy", 1565],
    smile: 48.4,
  };
}

await daisyVideo({
  post: "daisy-moon-signs",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    fx.boom(Q.was, false);
    for (const c of "aries taurus gemini cancer leo virgo libra scorpio sag cap aqua pisces".split(
      " ",
    )) {
      fx.whoosh(Q[c] - 0.16, 0.3, 0.2);
      fx.snap(Q[c] - 0.02, 0.22);
    }
    for (const c of "hungry canceled won kept dog wasnt wrote file booked scheduled notes tires".split(
      " ",
    ))
      fx.snap(Q[c], 0.3);
    fx.chime(Q.happier, 0.03);
    fx.chime(Q.won, 0.03);
    fx.whoosh(Q.booked, 0.6, 0.25);
    fx.whoosh(Q.see - 0.2, 0.45, 0.3);
    fx.chime(Q.atlas, 0.035);
  },
});
