// "Red Flag, Green Flag: Venus Signs, According to Daisy" (evergreen): the scenes and sound cues. Everything
// shared is in lib/daisy.mjs. Each sign's story is on a waving flag that turns from green to red on the punchline.
// The closing chart is the example in sky.json, with its Venus lit.
// Usage: node docs/social/tiktok/tools/video-daisy-venus-flags.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q */
function film() {
  // name, first word, green line and its mark, red line and its mark
  const SIGNS = [
    [
      "Aries",
      "aries",
      "Makes the first move.",
      "makes",
      "And the second.",
      "second",
    ],
    [
      "Taurus",
      "taurus",
      "Cooks for you.",
      "cooks",
      "Never shares the fries.",
      "never",
    ],
    [
      "Gemini",
      "gemini",
      "Always texts back.",
      "texts",
      "Everyone.",
      "everyone",
    ],
    [
      "Cancer",
      "cancer",
      "Remembers everything.",
      "remembers",
      "Everything.",
      "everything",
    ],
    ["Leo", "leo", "Posts you.", "posts", "Crops you.", "crops"],
    ["Virgo", "virgo", "Fixes your shelf.", "fixes", "Then, you.", "then"],
    [
      "Libra",
      "libra",
      "Looks amazing.",
      "looks",
      "Ninety minutes late.",
      "ninety",
    ],
    [
      "Scorpio",
      "scorpio",
      "Fiercely loyal.",
      "fiercely",
      "Liked your photo from 2014.",
      "liked",
    ],
    [
      "Sagittarius",
      "sag",
      "Loves adventure.",
      "loves",
      "Bought one ticket.",
      "bought",
    ],
    [
      "Capricorn",
      "cap",
      "Plans ahead.",
      "plans",
      "Sent a calendar invite.",
      "sent",
    ],
    ["Aquarius", "aqua", "Gives you space.", "gives", "So much space.", "much"],
    [
      "Pisces",
      "pisces",
      "Wrote you a poem.",
      "wrote",
      "You\u2019ve met once.",
      "met",
    ],
  ];
  const CUT = [0, ...SIGNS.map((s) => Q[s[1]]), Q.see].map((x) =>
    Math.max(0, x - E),
  );
  const W = 860,
    H = 430;
  const CLOTH = [
    ["#a5e6b4", "#2f9a68"],
    ["#ff9a86", "#c22a3c"],
  ];
  const YOU = "#4a1d6b";
  const phone = (x, y, w, h) => {
    box(x, y, w, h, w * 0.13, DARK);
    box(x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1, w * 0.09, IVORY);
  };
  const note = (s, x, y, size, c = IVORY, ink = DARK) => {
    g.font = UI.replace("{}", size);
    const w = g.measureText(s).width + size * 1.1;
    box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.35, c);
    words(s, x, y + size * 0.36, size, { fill: ink });
  };
  const candle = (x, y, h, t) => {
    box(x - 11, y - h, 22, h, 5, IVORY);
    g.save();
    g.fillStyle = "#ffcf5a";
    g.beginPath();
    g.ellipse(x + Math.sin(t * 9) * 2, y - h - 18, 9, 18, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  const pawn = (x, y, c) => {
    circle(x, y - 62, 17, c);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - 11, y - 50);
    g.lineTo(x + 11, y - 50);
    g.lineTo(x + 25, y);
    g.lineTo(x - 25, y);
    g.fill();
  };
  const plane = (x, y, z, rot) =>
    at2(
      x,
      y,
      z,
      () => {
        box(-150, -28, 300, 56, 28, IVORY);
        g.fillStyle = IVORY;
        for (const q of [
          [
            [-10, 0],
            [-90, 130],
            [-46, 130],
            [62, 0],
          ],
          [
            [-144, 0],
            [-182, -76],
            [-146, -76],
            [-88, 0],
          ],
        ]) {
          g.beginPath();
          q.forEach((v) => g.lineTo(...v));
          g.fill();
        }
        for (let k = 0; k < 6; k++) circle(-76 + k * 32, -5, 9, "#4a5fd0");
      },
      rot,
    );

  // Each story: 860 wide, 430 tall. r is 0 on the green flag and 1 on the red one; s is when that side began.
  const STORY = [
    // Aries: plays both sides of the board
    (t, r) => {
      const mv = out(p(t, Q.makes, 0.3)),
        two = out(p(t, Q.second, 0.3)),
        three = out(p(t, Q.yours, 0.3));
      const reach = r
        ? [mix(300, 500, three), mix(-150, -128, three)]
        : [mix(110, 190, mv), -128];
      person(680, 440, {
        hair: "bob",
        s: 1.1,
        tilt: r ? -0.14 : 0,
        l: r ? [-46, -250] : [-60, -80],
        r: r ? [46, -250] : [60, -80],
      });
      person(170, 440, {
        hair: "short",
        s: 1.1,
        tilt: 0.1,
        l: [-60, -90],
        r: [reach[0] * 0.86, reach[1]],
      });
      box(270, 330, 330, 110, 10, "#6d3f14");
      for (let k = 0; k < 8; k++)
        box(278 + k * 39.4, 330, 39.4, 26, 0, k % 2 ? DARK : IVORY);
      pawn(mix(312, 372, r ? 1 : mv) + (r ? 34 * two : 0), 330, IVORY);
      pawn(mix(560, 486, r ? three : 0), 330, "#c22a3c");
      if (!r)
        at2(420, 70, pop(t, Q.makes + 0.15), () => note("move 1", 0, 0, 46));
      else {
        at2(300, 70, pop(t, Q.second), () => note("move 2", 0, 0, 46));
        at2(560, 70, pop(t, Q.yours), () =>
          note("your move", 0, 0, 46, "#ffcf5a"),
        );
      }
    },
    // Taurus: dinner is yours, the fries are not
    (t, r) => {
      if (!r) {
        person(240, 440, {
          hair: "long",
          s: 1.1,
          l: [-60, -70],
          r: [150, -140],
        });
        box(196, 58, 88, 50, 10, IVORY);
        for (const [a, b] of [
          [206, 52],
          [240, 40],
          [274, 52],
        ])
          circle(a, b, 27, IVORY);
        box(420, 372, 420, 70, 10, "#6d3f14");
        g.fillStyle = IVORY;
        g.beginPath();
        g.ellipse(640, 362, 150, 24, 0, 0, TAU);
        g.fill();
        g.fillStyle = "#ffcf5a";
        g.beginPath();
        g.ellipse(640, 350, 104, 48, 0, Math.PI, 0);
        g.fill();
        for (let k = 0; k < 9; k++)
          circle(
            566 + k * 18,
            326 - Math.sin((k / 8) * 3.1) * 14,
            9,
            "#c93a3a",
          );
        for (let k = 0; k < 5; k++) {
          const c = (t * 0.6 + k * 0.2) % 1;
          if (t > Q.cooks - 0.3)
            heart(
              570 + k * 36 + Math.sin(t * 3 + k) * 10,
              280 - c * 210,
              22,
              "#d8365d",
              1 - c,
            );
        }
      } else {
        const no = Math.sin(t * 22) * 3;
        person(330, 440, {
          hair: "long",
          s: 1.2,
          tilt: 0.12,
          l: [-20, -60],
          r: [70, -60],
        });
        for (let k = 0; k < 11; k++)
          at2(
            356 + k * 19,
            300,
            1,
            () =>
              box(
                -9,
                -170 + (k % 3) * 24,
                18,
                200,
                4,
                k % 2 ? "#ffd34f" : "#ffe48c",
              ),
            (k - 5) * 0.045,
          );
        g.fillStyle = "#7a1024";
        g.beginPath();
        g.moveTo(336, 262);
        g.quadraticCurveTo(450, 310, 566, 262);
        g.lineTo(536, 440);
        g.lineTo(366, 440);
        g.fill();
        words("MINE", 451, 396, 62, { fill: IVORY });
        // arm around the box, and a hand that will not make it
        path(
          [
            [290, 262],
            [318, 322],
            [420, 306],
          ],
          32,
          DARK,
        );
        const h = 720 + 70 * out(p(t, Q.never + 0.5, 0.2)) + no;
        path(
          [
            [900, 170],
            [h, 190],
          ],
          38,
          YOU,
        );
        circle(h, 190, 26, YOU);
        at2(700, 70, pop(t, Q.never + 0.5), () => note("no.", 0, 0, 60));
      }
    },
    // Gemini: one second, for everyone
    (t, r) => {
      if (!r) {
        person(210, 440, {
          hair: "curly",
          s: 1.1,
          l: [-20, -140],
          r: [30, -140],
        });
        box(188, 226, 62, 92, 12, IVORY);
        phone(470, 22, 300, 460);
        box(500, 70, 170, 56, 28, "#cdbfe6");
        words("hey", 585, 109, 34);
        at2(660, 178, pop(t, Q.texts), () => {
          box(-100, -32, 190, 64, 32, "#4a5fd0");
          words("omg hi!!", -5, 12, 36, { fill: IVORY });
        });
        at2(660, 240, pop(t, Q.texts + 0.2), () => words("1 second", 0, 0, 28));
      } else
        for (let k = 0; k < 10; k++) {
          const x = 24 + (k % 5) * 166,
            y = 14 + Math.floor(k / 5) * 210;
          at2(
            x + 74,
            y + 98,
            pop(t, Q.everyone + RN(k + 4) * 0.35),
            () => {
              phone(-68, -96, 136, 192);
              box(-54, -72, 58, 28, 14, "#cdbfe6");
              box(-46, -26, 104, 40, 20, "#4a5fd0");
              words("omg hi!!", 6, 2, 21, { fill: IVORY });
              heart(34, 52, 15);
            },
            ((k % 3) - 1) * 0.05,
          );
        }
    },
    // Cancer: it is all written down
    (t, r) => {
      if (!r) {
        person(210, 440, {
          hair: "bun",
          s: 1.1,
          tilt: 0.08,
          l: [-60, -70],
          r: [96, -170],
        });
        box(296, 214, 58, 80, 10, IVORY);
        box(290, 204, 70, 18, 6, "#6d3f14");
        [
          ["your coffee", 560, 96],
          ["your sister\u2019s name", 600, 200],
          ["your birthday", 570, 304],
        ].forEach(([s, x, y], k) =>
          at2(
            x,
            y,
            pop(t, Q.remembers + k * 0.14),
            () => {
              note(s, 0, 0, 42);
              heart(-0, -44, 13);
            },
            (k - 1) * 0.03,
          ),
        );
      } else {
        const u = out(p(t, Q.everything - 0.05, 0.5));
        person(150, 440, {
          hair: "bun",
          s: 1.1,
          tilt: -0.05,
          l: [-50, -90],
          r: [126, -262],
        });
        box(290, 34, 540, 420 * u, 0, IVORY);
        box(270, 14, 580, 34, 17, "#cdbfe6");
        [
          "what you said",
          "how you said it",
          "the pause",
          "March 9, 6:14 PM",
          "\u201Cwhatever\u201D",
        ].forEach((s, k) => {
          const o = p(t, Q.everything + 0.06 + k * 0.09, 0.08);
          words(s, 390, 106 + k * 72, 42, {
            o,
            align: "left",
            fill: k === 3 ? "#c22a3c" : DARK,
          });
          if (o) {
            box(322, 74 + k * 72, 38, 38, 6, "#cdbfe6");
            path(
              [
                [330, 92 + k * 72],
                [339, 102 + k * 72],
                [356, 78 + k * 72],
              ],
              7,
              "#c22a3c",
            );
          }
        });
      }
    },
    // Leo: a beautiful photo of one of you
    (t, r) => {
      const c = r ? out(p(t, Q.crops + 0.05, 0.4)) : 0;
      const x0 = 150,
        w = mix(560, 262, c);
      box(x0 - 22, 14, 604, 402, 18, r ? "rgba(26,11,44,.35)" : IVORY);
      g.save();
      g.beginPath();
      g.rect(x0, 36, 560, 300);
      g.clip();
      const l = g.createLinearGradient(0, 36, 0, 336);
      l.addColorStop(0, "#ffd98a");
      l.addColorStop(1, "#e8743c");
      box(x0, 36, 560, 300, 0, l);
      circle(430, 236, 82, "#fff3cf");
      box(x0, 262, 560, 80, 0, "#7a3fb0");
      person(290, 392, {
        hair: "curly",
        s: 1.08,
        l: [-104, -210],
        r: [90, -150],
      });
      g.fillStyle = "#e9c46a";
      g.beginPath();
      [
        [254, 74],
        [262, 40],
        [277, 62],
        [290, 34],
        [303, 62],
        [318, 40],
        [326, 74],
      ].forEach((q) => g.lineTo(...q));
      g.fill();
      person(500, 392, { hair: "long", s: 1.02, l: [-90, -150], r: [70, -80] });
      if (r) box(x0 + w, 36, 560 - w, 300, 0, "rgba(26,11,44,.82)");
      g.restore();
      if (r) {
        g.strokeStyle = IVORY;
        g.lineWidth = 6;
        g.strokeRect(x0, 36, w, 300);
        for (const [a, b] of [
          [x0, 36],
          [x0 + w, 36],
          [x0, 336],
          [x0 + w, 336],
        ])
          box(a - 14, b - 14, 28, 28, 4, IVORY);
        at2(561, 196, pop(t, Q.crops + 0.42), () =>
          words("much better", 0, 0, 38, { fill: IVORY }),
        );
        words("just me", 290, 396, 40, {
          fill: IVORY,
          o: p(t, Q.crops + 0.42, 0.1),
        });
      } else {
        heart(
          190,
          374,
          25 * (1 + 0.2 * Math.max(0, Math.sin((t - Q.posts) * 8))),
        );
        words(`${Math.round(204 * p(t, Q.posts, 0.7))} likes`, 232, 388, 38, {
          align: "left",
        });
      }
    },
    // Virgo: the shelf was only the beginning
    (t, r) => {
      if (!r) {
        const d = out(p(t, Q.fixes, 0.35));
        at2(
          570,
          190,
          1,
          () => {
            box(-220, 0, 440, 26, 6, "#6d3f14");
            [
              "#c93a3a",
              "#4a5fd0",
              "#ffcf5a",
              "#7a3fb0",
              "#fffaf0",
              "#2c8f96",
            ].forEach((c, k) =>
              box(
                -170 + k * 46,
                -100 + (k % 3) * 12,
                40,
                100 - (k % 3) * 12,
                4,
                c,
              ),
            );
            circle(156, -30, 30, "#1f6b48");
            box(134, -28, 44, 28, 5, "#b8692c");
          },
          mix(0.16, 0, d),
        );
        person(230, 440, {
          hair: "bun",
          s: 1.1,
          l: [-60, -76],
          r: [128, -210],
        });
        box(330, 196, 78, 32, 8, "#ffcf5a");
        box(352, 220, 26, 52, 6, "#ffcf5a");
        at2(570, 310, pop(t, Q.fixes + 0.3), () => {
          box(-130, -24, 260, 48, 12, "#ffcf5a");
          box(-46, -14, 92, 28, 14, "#2f9a68");
          circle(Math.sin(t * 5) * 3, 0, 11, IVORY);
        });
      } else {
        person(170, 440, {
          hair: "bun",
          s: 1.1,
          tilt: 0.1,
          l: [-20, -120],
          r: [60, -150],
        });
        box(172, 256, 86, 110, 8, "#6d3f14");
        box(180, 268, 70, 90, 3, IVORY);
        for (let k = 0; k < 4; k++) box(190, 282 + k * 18, 50, 6, 3, DARK);
        const pose = out(p(t, Q.then + 0.3, 0.3));
        g.save();
        person(560, 440, {
          hair: "curly",
          s: 1.15,
          tilt: 0.1 * (1 - pose),
          l: [-64, -70],
          r: [64, -70],
        });
        g.restore();
        [
          ["the hair", 370, 60, 516, 134],
          ["posture", 736, 150, 632, 226],
          ["that shirt", 372, 210, 512, 300],
          ["your inbox", 718, 306, 628, 352],
        ].forEach(([s, x, y, a, b], k) => {
          const q = pop(t, Q.then + 0.1 + k * 0.13);
          if (q)
            path(
              [
                [x, y],
                [a, b],
              ],
              6,
              IVORY,
            );
          at2(x, y, q, () => note(s, 0, 0, 38, k % 2 ? "#ffcf5a" : IVORY));
        });
      }
    },
    // Libra: worth the wait, according to Libra
    (t, r) => {
      if (!r) {
        box(270, 10, 320, 430, 150, "#e9c46a");
        box(290, 30, 280, 420, 132, "#fff6df");
        for (let k = 0; k < 9; k++) {
          const a = Math.PI * (1 + k / 8);
          circle(
            430 + Math.cos(a) * 172,
            176 + Math.sin(a) * 160,
            14,
            IVORY,
            0.6 + 0.4 * Math.sin(t * 6 + k),
          );
        }
        person(430, 440, {
          hair: "long",
          s: 1.18,
          tilt: 0.08 * Math.sin(t * 3),
          l: [-104, -120],
          r: [30, -262],
        });
        heart(430, 306, 20, "#ffcf5a");
        for (let k = 0; k < 8; k++)
          spark(
            [90, 180, 230, 130, 700, 640, 770, 680][k],
            [90, 210, 60, 330, 80, 200, 260, 350][k],
            34,
            t > Q.looks - 0.1 ? Math.max(0, Math.sin(t * 5 + k * 1.9)) : 0,
            IVORY,
          );
      } else {
        const q = out(p(t, Q.ninety, 0.7)),
          m = Math.round(90 * q);
        person(250, 440, {
          hair: "short",
          s: 1.1,
          tilt: 0.34 * q,
          l: [-50, -96],
          r: [30, -210],
        });
        box(110, 352, 460, 28, 8, IVORY);
        box(320, 380, 34, 70, 0, IVORY);
        candle(420, 352, mix(150, 26, q), t);
        g.fillStyle = IVORY;
        g.beginPath();
        g.ellipse(420, 352, 26 + 26 * q, 9, 0, 0, TAU);
        g.fill();
        circle(700, 130, 104, IVORY);
        arc(700, 130, 104, 10, DARK);
        const a = (m / 60) * TAU - Math.PI / 2,
          b = ((7 + m / 60) / 12) * TAU - Math.PI / 2;
        path(
          [
            [700, 130],
            [700 + Math.cos(a) * 78, 130 + Math.sin(a) * 78],
          ],
          9,
          "#c22a3c",
        );
        path(
          [
            [700, 130],
            [700 + Math.cos(b) * 50, 130 + Math.sin(b) * 50],
          ],
          13,
          DARK,
        );
        at2(690, 306, pop(t, Q.ninety + 0.45), () =>
          bubble(0, 0, "almost ready!", 38),
        );
      }
    },
    // Scorpio: would take the rain for you, and the archive
    (t, r) => {
      if (!r) {
        for (let k = 0; k < 34; k++) {
          const y = (RN(k) * 430 + t * 620) % 470,
            x = RN(k + 60) * 900 - 20 - y * 0.12;
          if (x < 330 || x > 720 || y < 90)
            path(
              [
                [x, y - 30],
                [x - 5, y],
              ],
              5,
              "#e6f1ff",
            );
        }
        person(415, 440, {
          hair: "bob",
          s: 0.88,
          l: [-60, -70],
          r: [106, -212],
        });
        person(596, 440, {
          hair: "curly",
          s: 0.82,
          tilt: -0.14,
          l: [-70, -70],
          r: [60, -70],
        });
        path(
          [
            [508, 262],
            [508, 90],
          ],
          11,
          "#6d3f14",
        );
        g.fillStyle = "#7a1024";
        g.beginPath();
        g.arc(508, 172, 160, Math.PI, 0);
        for (let k = 0; k < 4; k++)
          g.arc(508 + 120 - k * 80, 172, 40, 0, Math.PI, true);
        g.fill();
        heart(508, 84, 24 * pop(t, Q.fiercely), IVORY);
      } else {
        phone(300, 14, 300, 470);
        box(322, 66, 256, 190, 8, "#ffd98a");
        g.save();
        g.beginPath();
        g.rect(322, 66, 256, 190);
        g.clip();
        person(436, 292, {
          hair: "curly",
          s: 0.6,
          l: [-88, -230],
          r: [88, -230],
        });
        g.restore();
        words("2014", 540, 100, 30, { fill: "#c22a3c" });
        const z = pop(t, Q.liked + 0.1);
        at2(450, 330, z * (1 + 0.1 * Math.sin(t * 8)), () => heart(0, 0, 46));
        person(110, 440, {
          hair: "bob",
          s: 1.1,
          tilt: 0.1,
          l: [-50, -90],
          r: [100, -150],
        });
        at2(
          726,
          110,
          pop(t, Q.liked + 0.25),
          () => {
            box(-110, -46, 220, 92, 20, DARK);
            words("3:12 AM", 0, 17, 46, { fill: "#ffcf5a" });
          },
          0.05,
        );
        at2(
          720,
          262,
          pop(t, Q.liked + 0.5),
          () => note("oh no", 0, 0, 44),
          -0.05,
        );
      }
    },
    // Sagittarius: window seat, singular
    (t, r) => {
      if (!r) {
        circle(660, 110, 62, "#ffcf5a");
        g.fillStyle = "#1f6b48";
        g.beginPath();
        [
          [0, 440],
          [150, 250],
          [250, 330],
          [430, 212],
          [640, 340],
          [740, 270],
          [870, 400],
          [870, 440],
        ].forEach((q) => g.lineTo(...q));
        g.fill();
        g.fillStyle = IVORY;
        g.beginPath();
        [
          [430, 212],
          [482, 248],
          [446, 258],
          [428, 242],
          [404, 262],
          [384, 250],
        ].forEach((q) => g.lineTo(...q));
        g.fill();
        const u = out(p(t, Q.loves - 0.1, 0.35));
        person(430, 222 + 50 * (1 - u), {
          hair: "short",
          s: 0.56,
          l: [-104, -270 + Math.sin(t * 12) * 12],
          r: [104, -270 - Math.sin(t * 12) * 12],
        });
        for (let k = 0; k < 3; k++) {
          const x = 120 + k * 60,
            y = 90 + (k % 2) * 40,
            f = Math.sin(t * 9 + k) * 10;
          path(
            [
              [x - 24, y - f],
              [x, y],
              [x + 24, y - f],
            ],
            7,
            DARK,
          );
        }
      } else {
        const c = p(t, Q.bought, 1.0);
        plane(mix(420, 640, c), mix(190, 90, c), 1, -0.18 * c);
        box(0, 396, 860, 40, 0, "#7a1024");
        person(150, 440, { hair: "bob", s: 1, l: [-66, -50], r: [80, -150] });
        box(40, 318, 84, 104, 12, "#e9c46a");
        box(64, 296, 36, 28, 8, "#e9c46a");
        at2(
          560,
          312,
          pop(t, Q.bought + 0.3),
          () => {
            box(-230, -62, 460, 124, 18, IVORY);
            box(-230, -62, 460, 34, [18, 18, 0, 0], "#4a5fd0");
            words("BOARDING PASS", 0, -37, 22, { fill: IVORY });
            words("Passengers: 1", 0, 34, 48);
          },
          -0.04,
        );
      }
    },
    // Capricorn: the relationship has an agenda
    (t, r) => {
      if (!r) {
        person(130, 440, {
          hair: "short",
          s: 1.1,
          l: [-60, -70],
          r: [116, -190],
        });
        box(276, 18, 556, 386, 14, "#24508a");
        for (let k = 1; k < 9; k++) {
          box(276 + k * 62, 18, 2, 386, 0, "#5f8cc9", 0.5);
          if (k < 6) box(276, 18 + k * 64, 556, 2, 0, "#5f8cc9", 0.5);
        }
        words("THE FIVE-YEAR PLAN", 554, 76, 38, { fill: IVORY });
        const q = p(t, Q.plans - 0.05, 0.7) * 4,
          P = [
            [330, 340],
            [440, 300],
            [550, 260],
            [660, 210],
            [770, 160],
          ];
        for (let k = 0; k < 4; k++) {
          const c = cl(q - k);
          if (c)
            path(
              [
                P[k],
                [mix(P[k][0], P[k + 1][0], c), mix(P[k][1], P[k + 1][1], c)],
              ],
              9,
              "#ffcf5a",
            );
        }
        P.forEach(([x, y], k) =>
          at2(x, y, q >= k - 0.05 ? 1 : 0, () => {
            circle(0, 0, 27, "#ffcf5a");
            if (k === 4) heart(0, 2, 17);
            else words(String(k + 1), 0, 12, 32);
          }),
        );
      } else
        at2(430, 212, pop(t, Q.sent - 0.02), () => {
          box(-330, -196, 660, 392, 24, IVORY);
          box(-330, -196, 660, 74, [24, 24, 0, 0], "#4a5fd0");
          words("INVITATION", 0, -146, 34, { fill: IVORY });
          words("Romance (weekly)", 0, -58, 58);
          words("7:00 \u2013 8:45 PM", 0, 4, 42);
          words("Agenda attached", 0, 60, 34, { fill: "#c22a3c" });
          const z = p(t, Q.sent + 0.55, 0.12);
          box(-250, 94, 230, 74, 37, "#2f9a68");
          words("Accept", -135, 144, 38, { fill: IVORY });
          box(20, 94, 230, 74, 37, z ? "#c22a3c" : "#cdbfe6");
          words("Propose", 135, 144, 38, { fill: z ? IVORY : DARK });
        });
    },
    // Aquarius: the other kind of space
    (t, r) => {
      if (!r) {
        person(210, 400, { hair: "bun", s: 1.05, l: [-60, -60], r: [66, -60] });
        person(650, 400, {
          hair: "long",
          s: 1.05,
          l: [-66, -60],
          r: [60, -60],
        });
        box(60, 330, 740, 34, 8, "#6d3f14");
        for (const x of [100, 730]) box(x, 360, 28, 80, 0, "#6d3f14");
        const u = out(p(t, Q.gives, 0.4));
        path(
          [
            [430 - 110 * u, 190],
            [430 + 110 * u, 190],
          ],
          8,
          IVORY,
        );
        for (const d of [-1, 1])
          path(
            [
              [430 + d * (110 * u - 22), 168],
              [430 + d * 110 * u, 190],
              [430 + d * (110 * u - 22), 212],
            ],
            8,
            IVORY,
          );
        heart(430, 110, 26 * pop(t, Q.gives + 0.15));
      } else {
        const u = out(p(t, Q.much - 0.05, 0.8));
        box(0, 0, W, H, 0, "#1a0b2c", 0.9 * u);
        for (let k = 0; k < 60; k++)
          circle(
            RN(k + 7) * 860,
            RN(k + 77) * 430,
            1.5 + RN(k + 3) * 3,
            IVORY,
            u * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k))),
          );
        circle(110, 440, 130, "#c22a3c");
        const x = mix(300, 740, u),
          y = mix(300, 110, u),
          z = mix(1, 0.42, u);
        g.save();
        g.shadowColor = "#ffb3a0";
        g.shadowBlur = 0;
        at2(110, 326, 1, () => {
          circle(0, -96, 50, IVORY);
          circle(0, -96, 38, YOU);
          box(-44, -52, 88, 78, 24, IVORY);
          path(
            [
              [40, -30],
              [84, -92 + Math.sin(t * 9) * 12],
            ],
            24,
            IVORY,
          );
        });
        path(
          [
            [150, 300],
            [mix(150, 420, u), mix(300, 280, u)],
            [x, y],
          ],
          4,
          "#cdbfe6",
        );
        at2(
          x,
          y,
          z,
          () => {
            circle(0, -96, 50, IVORY);
            circle(0, -96, 38, "#2c8f96");
            box(-44, -52, 88, 78, 24, IVORY);
            path(
              [
                [-40, -30],
                [-84, -80],
              ],
              24,
              IVORY,
            );
            path(
              [
                [40, -30],
                [84, -10],
              ],
              24,
              IVORY,
            );
            path(
              [
                [-20, 20],
                [-34, 74],
              ],
              26,
              IVORY,
            );
            path(
              [
                [20, 20],
                [40, 68],
              ],
              26,
              IVORY,
            );
          },
          t * 0.7,
        );
        g.restore();
        at2(330, 176, pop(t, Q.much + 0.45), () => note("hello?", 0, 0, 44));
      }
    },
    // Pisces: volume seven
    (t, r) => {
      person(210, 440, {
        hair: "long",
        s: 1.1,
        tilt: 0.1,
        l: [-60, -110],
        r: r ? [120, -150] : [70, -180],
      });
      if (!r) {
        at2(
          560,
          220,
          pop(t, Q.wrote - 0.05),
          () => {
            box(-190, -190, 380, 400, 8, IVORY);
            words("For You", 0, -122, 52, { fill: "#8a2c55" });
            for (let k = 0; k < 6; k++) {
              const c = cl(p(t, Q.wrote, 0.8) * 6 - k);
              if (c)
                path(
                  [
                    [-130, -66 + k * 40],
                    [-130 + (k % 2 ? 210 : 260) * c, -66 + k * 40],
                  ],
                  9,
                  DARK,
                );
            }
            heart(120, 160, 26);
          },
          0.04,
        );
        for (let k = 0; k < 4; k++) {
          const c = (t * 0.6 + k * 0.25) % 1;
          heart(330 + k * 14, 190 - c * 170, 17, "#d8365d", 1 - c);
        }
      } else {
        at2(
          420,
          250,
          1,
          () => {
            box(-104, -124, 208, 250, 10, "#8a2c55");
            box(-104, -124, 26, 250, 6, "#5a1d2b");
            words("US", 14, -34, 70, { fill: "#ffcf5a" });
            words("Volume 7", 14, 24, 34, { fill: IVORY });
            heart(14, 76, 20, IVORY);
          },
          -0.05,
        );
        person(700, 440, {
          hair: "short",
          s: 1.15,
          tilt: -0.1,
          l: [-76, -90],
          r: [76, -90],
        });
        at2(
          700,
          318,
          pop(t, Q.met - 0.02),
          () => {
            box(-88, -52, 176, 104, 12, "#4a5fd0");
            words("HELLO", 0, -20, 30, { fill: IVORY });
            box(-80, -8, 160, 48, 4, IVORY);
            words("my name is", 0, 26, 25);
          },
          0.05,
        );
        at2(690, 50, pop(t, Q.met + 0.25), () => bubble(0, 0, "hi\u2026?", 50));
      }
    },
  ];

  // The story is painted flat, lifted off the page, then drawn back as moving cloth.
  const cloth = [layer(), layer()];
  function paint(i, t, r) {
    const [a, b] = CLOTH[r],
      c = cloth[r];
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    const l = g.createRadialGradient(W / 2, 90, 20, W / 2, H / 2, W * 0.62);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.fillRect(0, 0, W, H);
    STORY[i](t, r);
    g.strokeStyle = "rgba(255,243,214,.75)";
    g.lineWidth = 5;
    g.strokeRect(9, 9, W - 18, H - 18);
    g.restore();
    c.clearRect(0, 0, W, H);
    c.drawImage(g.canvas, 0, 0, W, H, 0, 0, W, H);
  }
  // open: how much of its length has unfurled; from..to: the part of the cloth that shows
  function wave(c, x, y, t, { open = 1, from = 0, to = 1, wild = 0 } = {}) {
    const n = 4;
    for (let u = from * W; u < to * W; u += n) {
      const k = u / W,
        amp = (7 + 34 * wild) * Math.min(1, k * 2.2),
        ph = u * 0.0105 - t * 5.2,
        dy = Math.sin(ph) * amp,
        sh = Math.cos(ph) * Math.min(1, k * 2.2);
      const X = x + u * open;
      g.drawImage(c.canvas, u, 0, n, H, X, y + dy, n * open + 0.7, H);
      g.fillStyle =
        sh > 0
          ? `rgba(255,250,230,${0.13 * sh})`
          : `rgba(20,4,30,${-0.24 * sh})`;
      g.fillRect(X, y + dy, n * open + 0.1, H);
    }
  }
  function pole(x, y0, y1) {
    const l = g.createLinearGradient(x - 9, 0, x + 9, 0);
    l.addColorStop(0, "#8f6a22");
    l.addColorStop(0.4, "#fff0bd");
    l.addColorStop(1, "#a87b2a");
    g.fillStyle = l;
    g.fillRect(x - 9, y0, 18, y1 - y0);
  }
  // A small flag for the opening
  function mini(x, y, r, t, z, rot) {
    at2(
      x,
      y,
      z,
      () => {
        pole(0, -250, 40);
        circle(0, -256, 15, GOLD);
        g.fillStyle = CLOTH[r][1];
        g.save();
        if (!r) g.scale(-1, 1);
        g.beginPath();
        for (let k = 0; k <= 20; k++)
          g.lineTo(k * 14, -240 + Math.sin(k * 0.35 - t * 6) * k * 0.7);
        for (let k = 20; k >= 0; k--)
          g.lineTo(k * 14, -70 + Math.sin(k * 0.35 - t * 6) * k * 0.7);
        g.fill();
        g.restore();
        if (r)
          (path(
            [
              [110, -196],
              [180, -118],
            ],
            18,
            IVORY,
          ),
            path(
              [
                [180, -196],
                [110, -118],
              ],
              18,
              IVORY,
            ));
        else
          path(
            [
              [-190, -154],
              [-158, -120],
              [-100, -194],
            ],
            18,
            IVORY,
          );
      },
      rot,
    );
  }
  function disc(x, y, r) {
    if (r > 0) planet("venus", x, y, r, { glow: 0.5 });
  }
  function sign(t, s, i) {
    const [name, , a, at, b, bt] = SIGNS[i],
      red = t >= Q[bt] - 0.06,
      w = p(t, Q[bt] - 0.06, 0.2);
    g.fillStyle = "#000";
    if (w < 1) paint(i, t, 0);
    if (red) paint(i, t, 1);
    back(t);
    wide(t, i % 2 ? s - 5 : s);
    // light from the flag on the night around it
    const c = red ? "255,90,90" : "120,230,160",
      l = g.createRadialGradient(540, 410, 200, 540, 410, 760);
    l.addColorStop(0, `rgba(${c},.34)`);
    l.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = l;
    g.fillRect(0, 0, 1080, 1180);
    const open = out(p(t, s, 0.3)),
      X = 118,
      Y = 196;
    const wild = Math.max(
      1 - p(t, s, 0.6),
      red ? 1 - p(t, Q[bt] - 0.06, 0.55) : 0,
    );
    if (w < 1) wave(cloth[0], X, Y, t, { open, wild, from: w });
    if (red) wave(cloth[1], X, Y, t, { wild, to: w });
    pole(108, 176, 690);
    circle(108, 170, 17, GOLD);
    disc(118, 96, 52 * pop(t, s));
    text(`${name} Venus`, 194, 128, 100, {
      align: "left",
      max: 650,
      ...inn(t, s, 0.1),
    });
    label(`${i + 1} / 12`, 1000, 120, 30, { align: "right", o: 0.8 });
    const z = red ? pop(t, Q[bt] - 0.04) : pop(t, s + 0.12);
    at2(820, 640, z, () => {
      box(-142, -30, 284, 60, 30, red ? "#e0233b" : "#1f8a59");
      label(red ? "RED FLAG" : "GREEN FLAG", 0, 11, 30, {
        fill: IVORY,
        shadow: 0,
      });
    });
    text(a, 540, 752, 78, inn(t, Q[at] - 0.05, 0.12));
    let line = b;
    if (i === 0 && t >= Q.yours - 0.05) line = "And yours.";
    const m = i === 0 && line !== b ? Q.yours : Q[bt];
    ital(line, 540, 852 + lift(t, m), 108, {
      ...inn(t, m - 0.05, 0.12),
      fill: "#ffb3a6",
    });
  }
  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      if (t < Q.lets - E) {
        text("Your Venus sign", 540, 1300, 132);
        ital("is your type.", 540, 1440, 140, {
          fill: GOLD,
          ...inn(t, 0.9, 0.15),
        });
      } else if (t < Q.im - E) {
        ital("Let\u2019s discuss.", 540, 1310, 150, {
          fill: GOLD,
          ...inn(t, Q.lets - 0.05, 0.12),
        });
        mini(500, 1650, 0, t, pop(t, Q.lets), -0.1);
        mini(580, 1650, 1, t, pop(t, Q.lets + 0.22), 0.1);
      } else
        ital("I\u2019m Daisy.", 540, 1400 + lift(t, Q.im), 160, {
          ...inn(t, Q.im - 0.05, 0.15),
          fill: GOLD,
        });
    } else if (k <= 12) sign(t, s, k - 1);
    else
      ending(t, s, {
        says: "Find your Venus.",
        tag: "WHERE IS YOUR VENUS?",
        dim: (n) => (n === "venus" ? 1 : 0.3),
      });
  }
  return {
    CUT,
    scene,
    cover: ["VENUS SIGNS", "Red Flag, Green Flag", "According to Daisy", 1550],
    smile: 49.2,
  };
}

await daisyVideo({
  post: "daisy-venus-flags",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    fx.snap(Q.lets, 0.3);
    fx.snap(Q.lets + 0.22, 0.3);
    for (const c of "aries taurus gemini cancer leo virgo libra scorpio sag cap aqua pisces".split(
      " ",
    ))
      fx.whoosh(Q[c] - 0.16, 0.35, 0.22);
    for (const c of "second never everyone everything crops then ninety liked bought sent much met".split(
      " ",
    )) {
      fx.whoosh(Q[c] - 0.14, 0.22, 0.2);
      fx.snap(Q[c], 0.36);
    }
    fx.snap(Q.yours, 0.3);
    fx.chime(Q.looks, 0.03);
    fx.whoosh(Q.see - 0.2, 0.45, 0.3);
    fx.chime(Q.atlas, 0.035);
  },
});
