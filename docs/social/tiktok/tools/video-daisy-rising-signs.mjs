// "Your Rising Sign, According to Daisy" (evergreen): the scenes and sound cues. Everything shared is in
// lib/daisy.mjs. A pair of doors opens on the same party twelve times, once for each sign's way of walking in.
// Her footage is in color, from look 3 in daisy-studies. The closing chart is the example in sky.json, with its
// Rising sign lit.
// Usage: node docs/social/tiktok/tools/video-daisy-rising-signs.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global SKY, Q */
function film() {
  // name, first word, first line and its mark, second line and its mark
  const SIGNS = [
    [
      "Aries",
      "aries",
      "Didn\u2019t knock.",
      "knock",
      "Already inside.",
      "already",
    ],
    [
      "Taurus",
      "taurus",
      "Arrives slowly.",
      "slowly",
      "Takes the good chair.",
      "chair",
    ],
    [
      "Gemini",
      "gemini",
      "Says a quick hello.",
      "hello",
      "Forty minutes.",
      "forty",
    ],
    ["Cancer", "cancer", "Brings snacks.", "snacks", "Adopts you.", "adopts"],
    ["Leo", "leo", "Makes an entrance.", "entrance", "Twice.", "twice"],
    [
      "Virgo",
      "virgo",
      "Compliments your home.",
      "home",
      "Straightens it.",
      "straightens",
    ],
    [
      "Libra",
      "libra",
      "Loves your outfit.",
      "outfit",
      "Loves everyone\u2019s.",
      "everyones",
    ],
    [
      "Scorpio",
      "scorpio",
      "Says nothing.",
      "nothing",
      "Knows everything.",
      "knows",
    ],
    [
      "Sagittarius",
      "sag",
      "Tells a story.",
      "story",
      "Breaks a lamp.",
      "breaks",
    ],
    [
      "Capricorn",
      "cap",
      "Firm handshake.",
      "firm",
      "It\u2019s a birthday party.",
      "birthday",
    ],
    ["Aquarius", "aqua", "Talks to the cat.", "talks", "Only the cat.", "only"],
    ["Pisces", "pisces", "Wrong party.", "wrong", "Stays anyway.", "stays"],
  ];
  // fire, earth, air, water: the light in the room
  const TONE = [
    ["#ffc08a", "#c2452f"],
    ["#cfe6a0", "#3f8058"],
    ["#ffe9ae", "#d38d2f"],
    ["#b9d0ff", "#4d59c0"],
  ];
  const CUT = [0, ...SIGNS.map((s) => Q[s[1]]), Q.need].map((x) =>
    Math.max(0, x - E),
  );
  const W = 760,
    H = 450,
    X = 160,
    Y = 206;
  const WOOD = "#6d3f14",
    RED = "#c93a3a",
    BLUE = "#4a5fd0",
    SUN = "#ffcf5a";

  // ---- party props
  const note = (s, x, y, size, c = IVORY, ink = DARK) => {
    g.font = UI.replace("{}", size);
    const w = g.measureText(s).width + size * 1.1;
    box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.35, c);
    words(s, x, y + size * 0.36, size, { fill: ink });
  };
  const hat = (x, y, s, c = RED) => {
    g.save();
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, y - 74 * s);
    g.lineTo(x + 34 * s, y);
    g.lineTo(x - 34 * s, y);
    g.fill();
    g.restore();
    circle(x, y - 74 * s, 11 * s, SUN);
  };
  const balloon = (x, y, r, c, t) => {
    const s = Math.sin(t * 2 + x) * 7;
    path(
      [
        [x + s, y + r],
        [x + s * 0.4, y + r + 60],
        [x, y + r + 130],
      ],
      3,
      IVORY,
    );
    g.save();
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x + s, y, r * 0.86, r, 0, 0, TAU);
    g.fill();
    g.restore();
    circle(x + s - r * 0.3, y - r * 0.35, r * 0.16, IVORY, 0.7);
  };
  const bunting = (y) => {
    for (let k = 0; k < 13; k++) {
      const x = 18 + k * 60,
        d = y + Math.sin((k / 12) * Math.PI) * 34;
      g.fillStyle = [RED, SUN, BLUE, IVORY, "#7a3fb0"][k % 5];
      g.beginPath();
      g.moveTo(x - 24, d);
      g.lineTo(x + 24, d);
      g.lineTo(x, d + 44);
      g.fill();
    }
  };
  const lamp = (x, y, on = 1) => {
    if (on) {
      const l = g.createRadialGradient(x, y - 200, 10, x, y - 200, 190);
      l.addColorStop(0, "rgba(255,250,215,.85)");
      l.addColorStop(1, "rgba(255,250,215,0)");
      g.fillStyle = l;
      g.fillRect(x - 200, y - 400, 400, 400);
    }
    box(x - 6, y - 170, 12, 170, 4, WOOD);
    box(x - 44, y - 14, 88, 14, 7, WOOD);
    g.fillStyle = on ? "#fff3c4" : "#a79bb5";
    g.beginPath();
    g.moveTo(x - 38, y - 250);
    g.lineTo(x + 38, y - 250);
    g.lineTo(x + 66, y - 160);
    g.lineTo(x - 66, y - 160);
    g.fill();
  };
  const cat = (x, y, s, t, talk = 0) =>
    at2(x, y, s, () => {
      path(
        [
          [52, -20],
          [104, -34],
          [112 + Math.sin(t * 3) * 14, -92],
        ],
        17,
        DARK,
      );
      g.fillStyle = DARK;
      g.beginPath();
      g.ellipse(6, -52, 56, 66, 0, 0, TAU);
      g.fill();
      circle(0, -132, 45, DARK);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(d * 42, -142);
        g.lineTo(d * 37, -198);
        g.lineTo(d * 7, -170);
        g.fill();
        g.save();
        g.fillStyle = SUN;
        g.beginPath();
        g.ellipse(
          d * 17,
          -136,
          10,
          Math.sin(t * 1.7) > 0.96 ? 1 : 12,
          0,
          0,
          TAU,
        );
        g.fill();
        g.restore();
        box(d * 17 - 2, -146, 4, 20, 2, DARK);
        for (const q of [-4, 6])
          path(
            [
              [d * 14, -114],
              [d * 60, -118 + q * 2],
            ],
            2.5,
            IVORY,
          );
      }
      circle(0, -118, 5, "#ffb3c4");
      if (talk) circle(0, -106, 5 + 3 * Math.sin(t * 20), "#ffb3c4");
    });
  const floor = (y = 400) => {
    box(0, y, W, H - y, 0, "rgba(60,24,40,.55)");
    box(0, y - 6, W, 8, 0, "rgba(255,250,225,.5)");
  };
  const cake = (x, y, t) => {
    box(x - 80, y - 62, 160, 62, 10, "#ffd3de");
    box(x - 80, y - 62, 160, 22, 10, IVORY);
    box(x - 54, y - 112, 108, 52, 10, "#ffd3de");
    box(x - 54, y - 112, 108, 18, 9, IVORY);
    for (const d of [-32, 0, 32]) {
      box(x + d - 5, y - 144, 10, 34, 3, BLUE);
      circle(x + d + Math.sin(t * 13 + d) * 2, y - 154, 9, SUN);
    }
  };

  // Each room is 760 wide and 450 tall, floor at the bottom. r turns to 1 on the second line.
  const ROOM = [
    // Aries: the doors are optional
    (t, r) => {
      if (!r) {
        const d = t - Q.aries;
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * TAU + 0.3,
            m = 1 - Math.exp(-d * 5);
          at2(
            380 + Math.cos(a) * 340 * m,
            230 + Math.sin(a) * 190 * m,
            1,
            () => box(-34, -9, 68, 18, 3, k % 2 ? "#8a4fb0" : "#5b2a86"),
            a + d * 2,
          );
        }
        const z = 0.9 + 0.35 * out(p(t, Q.aries, 0.4));
        person(380, 450, {
          hair: "short",
          s: 1.1 * z,
          l: [-128, -250],
          r: [128, -250],
        });
        at2(600, 96, pop(t, Q.knock), () => note("HI!", 0, 0, 74), 0.08);
        at2(
          158,
          96,
          pop(t, Q.knock + 0.2),
          () => {
            note("doorbell", 0, 0, 38, "#cdbfe6");
            path(
              [
                [-104, 14],
                [104, -14],
              ],
              8,
              RED,
            );
          },
          -0.06,
        );
      } else {
        lamp(690, 420);
        box(90, 220, 520, 190, 46, "#3a1d55");
        path(
          [
            [250, 318],
            [410, 322],
            [530, 290],
            [600, 240],
          ],
          44,
          DARK,
        );
        path(
          [
            [520, 300],
            [610, 262],
          ],
          40,
          DARK,
        );
        person(210, 340, {
          hair: "short",
          s: 1.05,
          tilt: -0.1,
          l: [-104, -186],
          r: [92, -60],
        });
        box(56, 300, 580, 110, 40, "#2c1444");
        path(
          [
            [470, 306],
            [628, 226],
          ],
          44,
          DARK,
        );
        at2(334, 268, 1, () => {
          g.fillStyle = IVORY;
          g.beginPath();
          g.ellipse(0, 10, 62, 13, 0, 0, TAU);
          g.fill();
          for (const q of [-28, 0, 28]) circle(q, -4, 16, SUN);
        });
        at2(440, 88, pop(t, Q.already + 0.15), () =>
          bubble(0, 0, "where\u2019s the food?", 42),
        );
      }
    },
    // Taurus: overtaken by a snail
    (t, r) => {
      if (!r) {
        floor();
        const q = t - Q.taurus;
        person(150 + q * 34, 430, {
          hair: "long",
          s: 1.05,
          tilt: 0.04 * Math.sin(t * 3),
          l: [-56, -80],
          r: [60, -70],
        });
        const x = 90 + q * 270;
        path(
          [
            [x - 50, 424],
            [x + 52, 424],
          ],
          20,
          "#ffd98a",
        );
        path(
          [
            [x + 44, 420],
            [x + 58, 384],
          ],
          13,
          "#ffd98a",
        );
        for (const d of [-7, 8])
          path(
            [
              [x + 57, 384],
              [x + 58 + d, 360],
            ],
            4,
            "#ffd98a",
          );
        circle(x - 6, 392, 36, WOOD);
        arc(x - 6, 392, 21, 7, SUN);
        circle(x - 6, 392, 7, SUN);
        at2(560, 92, pop(t, Q.slowly), () => note("no rush", 0, 0, 52));
      } else {
        lamp(660, 430);
        box(190, 118, 330, 330, 70, "#7a1024");
        box(150, 260, 90, 190, 40, "#5a0a1a");
        box(470, 260, 90, 190, 40, "#5a0a1a");
        person(355, 420, {
          hair: "long",
          s: 1.12,
          l: [-120, -96],
          r: [120, -96],
        });
        box(212, 318, 286, 140, 34, "#7fb58a");
        for (let k = 0; k < 5; k++)
          box(232 + k * 54, 318, 15, 140, 0, "#5f9670", 0.8);
        for (let k = 0; k < 4; k++) {
          const c = ((t - Q.chair) * 0.7 + k * 0.25) % 1;
          heart(270 + k * 60, 130 - c * 110, 17, "#d8365d", 1 - c);
        }
        person(70, 450, {
          hair: "short",
          s: 0.95,
          tilt: 0.16,
          l: [-60, -70],
          r: [92, -170],
        });
        at2(136, 72, pop(t, Q.chair + 0.3), () => note("my seat?", 0, 0, 40));
      }
    },
    // Gemini: and another thing
    (t, r) => {
      const wear = r ? p(t, Q.forty, 0.5) : 0,
        w = Math.sin(t * 12) * 24;
      person(170, 450, {
        hair: "curly",
        s: 1.1,
        l: [-104, -180 - w],
        r: [108, -190 + w],
      });
      person(610, 450 + 26 * wear, {
        hair: "bob",
        s: 1.05,
        tilt: 0.42 * wear,
        l: [-60, -66],
        r: [60, -66],
      });
      if (!r) at2(330, 110, pop(t, Q.hello), () => bubble(0, 0, "hi!", 88));
      else {
        [
          "so ANYWAY",
          "wait, it gets better",
          "where was I?",
          "oh! also,",
        ].forEach((s, k) =>
          at2(
            [310, 440, 390, 500][k],
            [50, 122, 196, 268][k],
            pop(t, Q.forty + k * 0.13),
            () => note(s, 0, 0, 40, k % 2 ? SUN : IVORY),
            (k % 2 ? 1 : -1) * 0.03,
          ),
        );
        box(286, 338, 200, 84, 16, DARK);
        words(
          `${String(Math.round(40 * out(p(t, Q.forty, 0.55)))).padStart(2, "0")}:00`,
          386,
          401,
          58,
          { fill: "#ff8a5c" },
        );
      }
    },
    // Cancer: you have a family now
    (t, r) => {
      if (!r) {
        person(250, 450, {
          hair: "bun",
          s: 1.12,
          l: [-34, -116],
          r: [150, -130],
        });
        box(280, 300, 390, 50, 14, "#cdbfe6");
        for (let k = 0; k < 6; k++)
          circle(
            322 + k * 62,
            290 - (k % 2) * 12,
            30,
            k % 2 ? "#d9962f" : "#ffd3de",
          );
        for (let k = 0; k < 6; k++)
          circle(322 + k * 62, 284 - (k % 2) * 12, 7, DARK, 0.7);
        for (let k = 0; k < 3; k++) {
          const c = (t * 0.7 + k * 0.33) % 1;
          path(
            [0, 1, 2, 3].map((q) => [
              390 + k * 80 + Math.sin(t * 4 + q * 1.4) * 9,
              240 - c * 60 - q * 20,
            ]),
            7,
            `rgba(255,250,240,${0.8 * (1 - c)})`,
          );
        }
        at2(530, 90, pop(t, Q.snacks), () => note("I made extra", 0, 0, 50));
      } else {
        person(290, 450, {
          hair: "short",
          s: 1,
          tilt: 0.1,
          l: [-50, -60],
          r: [50, -60],
        });
        box(214, 268, 152, 200, 56, "#d8365d");
        for (let k = 0; k < 4; k++)
          heart(
            250 + (k % 2) * 76,
            316 + Math.floor(k / 2) * 72,
            15,
            "#ffd3de",
          );
        person(190, 450, {
          hair: "bun",
          s: 1.12,
          tilt: 0.16,
          l: [-60, -80],
          r: [154, -130],
        });
        at2(
          560,
          210,
          pop(t, Q.adopts + 0.05),
          () => {
            box(-160, -128, 320, 256, 8, IVORY);
            box(-146, -114, 292, 228, 4, "#ffe9a8");
            words("CERTIFICATE", 0, -70, 32);
            words("Officially", 0, -14, 40);
            words("my child", 0, 34, 46, { fill: "#8a2c55" });
            circle(0, 82, 24, RED);
            heart(0, 82, 12, IVORY);
          },
          0.05,
        );
        at2(230, 56, pop(t, Q.adopts + 0.35), () =>
          bubble(-20, 0, "are you eating?", 38),
        );
      }
    },
    // Leo: take two
    (t, r) => {
      const l = g.createLinearGradient(0, 0, 0, H);
      l.addColorStop(0, "rgba(255,252,225,.95)");
      l.addColorStop(1, "rgba(255,252,225,.3)");
      g.fillStyle = l;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(380 + d * 330, 0);
        g.lineTo(380 + d * 270, 0);
        g.lineTo(380 - d * 40, H);
        g.lineTo(380 + d * 190, H);
        g.fill();
      }
      g.fillStyle = "#b01c33";
      g.beginPath();
      g.moveTo(300, 380);
      g.lineTo(460, 380);
      g.lineTo(560, H);
      g.lineTo(200, H);
      g.fill();
      const w = Math.sin(t * 6) * 16,
        z = r ? 1.24 : 1.12;
      g.fillStyle = r ? "#7a3fb0" : "#b01c33";
      g.beginPath();
      g.moveTo(380 - 50 * z, 450 - 190 * z);
      g.lineTo(380 + 50 * z, 450 - 190 * z);
      g.lineTo(380 + 160 * z, 450);
      g.lineTo(380 - 160 * z, 450);
      g.fill();
      person(380, 450, {
        hair: "curly",
        s: z,
        l: [-140, -232 + w],
        r: [140, -232 - w],
      });
      g.fillStyle = SUN;
      g.beginPath();
      const cy = 450 - 312 * z;
      [
        [-44, 26],
        [-50, -26],
        [-22, 2],
        [0, -40],
        [22, 2],
        [50, -26],
        [44, 26],
      ].forEach(([a, b]) => g.lineTo(380 + a * z, cy + b * z));
      g.fill();
      const s0 = r ? Q.twice : Q.entrance - 0.5;
      for (let k = 0; k < 44; k++) {
        const c = t - s0 - RN(k) * 0.4;
        if (c > 0)
          box(
            RN(k + 20) * W,
            -30 + c * (260 + RN(k + 9) * 220),
            14,
            24,
            4,
            [SUN, RED, BLUE, IVORY, "#7a3fb0"][k % 5],
          );
      }
      if (r)
        at2(
          120,
          110,
          pop(t, Q.twice + 0.05),
          () => {
            box(-90, -34, 180, 110, 10, DARK);
            at2(
              -88,
              -36,
              1,
              () => {
                box(0, -30, 184, 30, 4, IVORY);
                for (let k = 0; k < 5; k++)
                  box(10 + k * 38, -30, 18, 30, 0, DARK);
              },
              -0.35 * (1 - p(t, Q.twice + 0.25, 0.1)),
            );
            words("TAKE 2", 0, 38, 42, { fill: IVORY });
          },
          -0.06,
        );
    },
    // Virgo: every frame, two degrees at a time
    (t, r) => {
      const q = r ? out(p(t, Q.straightens, 0.5)) : 0;
      [
        [330, 110, 0.17],
        [500, 150, -0.14],
        [660, 100, 0.2],
      ].forEach(([x, y, a], k) =>
        at2(
          x,
          y,
          1,
          () => {
            box(-70, -62, 140, 124, 6, WOOD);
            box(-58, -50, 116, 100, 3, ["#b9d0ff", "#ffd98a", "#ffd3de"][k]);
            if (k === 0)
              (circle(24, -16, 16, SUN), box(-58, 16, 116, 34, 3, "#3f8058"));
            if (k === 1) person(0, 52, { s: 0.36, hair: "bun" });
            if (k === 2) heart(0, 0, 32);
          },
          a * (1 - q),
        ),
      );
      box(410, 330, 330, 26, 6, WOOD);
      box(440, 350, 22, 100, 0, WOOD);
      box(690, 350, 22, 100, 0, WOOD);
      for (let k = 0; k < 4; k++)
        at2(
          480 + k * 62,
          330,
          1,
          () => {
            box(-20, -58, 40, 58, 6, [RED, BLUE, SUN, "#7a3fb0"][k]);
            box(-9, -72, 18, 16, 3, IVORY);
          },
          [0.22, -0.16, 0.3, -0.25][k] * (1 - q),
        );
      person(170, 450, {
        hair: "bun",
        s: 1.1,
        tilt: r ? 0.12 : 0,
        l: [-60, -76],
        r: r ? [112, -260] : [30, -160],
      });
      if (!r)
        at2(134, 50, pop(t, Q.home), () => bubble(0, 0, "so charming!", 34));
      else {
        at2(330, 24, pop(t, Q.straightens + 0.1), () => {
          box(-74, -15, 148, 30, 8, SUN);
          box(-26, -9, 52, 18, 9, "#3f8058");
          circle(0, 0, 7, IVORY);
        });
        for (let k = 0; k < 6; k++)
          spark(
            [410, 580, 730, 440, 610, 740][k],
            [60, 70, 180, 240, 250, 290][k],
            28,
            Math.max(0, Math.sin(t * 6 + k * 1.7)) *
              p(t, Q.straightens + 0.4, 0.1),
            IVORY,
          );
        at2(130, 66, pop(t, Q.straightens + 0.45), () =>
          bubble(0, 0, "better.", 46),
        );
      }
    },
    // Libra: compliments to the whole room
    (t, r) => {
      const coat = (x, c, s = 1, y = 450) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x - 58 * s, y - 180 * s);
        g.lineTo(x + 58 * s, y - 180 * s);
        g.lineTo(x + 88 * s, y);
        g.lineTo(x - 88 * s, y);
        g.fill();
        for (let k = 0; k < 3; k++)
          circle(x, y - (140 - k * 44) * s, 7 * s, SUN);
      };
      if (!r) {
        person(210, 450, {
          hair: "long",
          s: 1.12,
          tilt: 0.08,
          l: [-34, -190],
          r: [120, -220],
        });
        person(540, 450, {
          hair: "short",
          s: 1.12,
          l: [-70, -80],
          r: [70, -80],
        });
        coat(540, "#d8365d", 1.1);
        for (let k = 0; k < 4; k++)
          spark(
            [440, 660, 650, 430][k],
            [210, 180, 330, 360][k],
            32,
            Math.max(0, Math.sin(t * 6 + k * 1.6)),
            IVORY,
          );
        at2(372, 56, pop(t, Q.outfit), () => bubble(0, 0, "that COAT!", 44));
      } else {
        [
          ["bob", "#4a5fd0"],
          ["curly", "#ffcf5a"],
          ["bun", "#3f8058"],
          ["short", "#7a3fb0"],
          ["long", "#d8365d"],
        ].forEach(([h, c], k) => {
          const x = 100 + k * 140;
          person(x, 450, { hair: h, s: 0.86, l: [-60, -60], r: [60, -60] });
          coat(x, c, 0.84);
          at2(
            x,
            k % 2 ? 142 : 78,
            pop(t, Q.everyones + k * 0.12),
            () =>
              note(
                ["and yours!", "YOURS!", "so chic", "stunning", "obsessed"][k],
                0,
                0,
                30,
                k % 2 ? SUN : IVORY,
              ),
            (k % 2 ? 1 : -1) * 0.05,
          );
        });
      }
    },
    // Scorpio: in the corner, with the facts
    (t, r) => {
      box(0, 0, W, H, 0, "#120a30", r ? 0.32 : 0.12);
      const P = [
        [350, "curly"],
        [500, "short"],
        [650, "long"],
      ];
      P.forEach(([x, h], k) =>
        person(x, 450, {
          hair: h,
          s: 0.88,
          tilt: Math.sin(t * 3 + k) * 0.05,
          l: [-60, -70],
          r: k === 1 ? [60, -190] : [60, -70],
        }),
      );
      person(130, 450, { hair: "bob", s: 1.22, l: [-50, -120], r: [50, -120] });
      for (const d of [-1, 1])
        box(130 + d * 18 - 13, 122, 26, 7, 3, r ? SUN : IVORY);
      if (!r) at2(270, 84, pop(t, Q.nothing), () => bubble(0, 0, "\u2026", 76));
      else
        [
          ["hid the dip", 330, 44, 352, 176],
          ["leaving by nine", 500, 122, 502, 176],
          ["regifted that", 632, 44, 652, 176],
        ].forEach(([s, x, y, a, b], k) => {
          const q = pop(t, Q.knows + k * 0.16);
          if (q)
            path(
              [
                [x, y],
                [a, b],
              ],
              5,
              SUN,
            );
          at2(x, y, q, () => note(s, 0, 0, 31, SUN));
        });
    },
    // Sagittarius: the bear part is where the lamp goes
    (t, r) => {
      const w = Math.sin(t * 9) * 26;
      floor();
      if (!r) {
        lamp(520, 420);
        person(200, 440, {
          hair: "short",
          s: 1.12,
          tilt: 0.06 * Math.sin(t * 6),
          l: [-140, -200 + w],
          r: [140, -200 - w],
        });
        at2(490, 64, pop(t, Q.story), () =>
          bubble(0, 0, "so the BEAR says", 46),
        );
      } else {
        const q = p(t, Q.breaks - 0.05, 0.28),
          h = q * q;
        box(0, 0, W, H, 0, "#120a30", 0.38 * p(t, Q.breaks + 0.2, 0.06));
        person(200, 440, {
          hair: "short",
          s: 1.12,
          tilt: q === 1 ? 0.16 : 0,
          l: q === 1 ? [-30, -230] : [-140, -200],
          r: q === 1 ? [30, -230] : [172, -212],
        });
        g.save();
        g.translate(520, 420);
        g.rotate(1.45 * h);
        g.translate(-520, -420);
        lamp(520, 420, q < 1);
        g.restore();
        if (q === 1) {
          const d = t - Q.breaks - 0.23;
          for (let k = 0; k < 14; k++) {
            const a = -Math.PI * (0.1 + 0.8 * RN(k)),
              v = 260 + 240 * RN(k + 8);
            const y = 390 + Math.sin(a) * v * d + 900 * d * d;
            at2(
              550 + Math.cos(a) * v * d,
              Math.min(432, y),
              1,
              () => {
                g.fillStyle = k % 2 ? IVORY : "#fff3c4";
                g.beginPath();
                g.moveTo(-11, 8);
                g.lineTo(12, 5);
                g.lineTo(0, -14);
                g.fill();
              },
              k + Math.min(d, 0.5) * 8,
            );
          }
          at2(
            560,
            180,
            pop(t, Q.breaks + 0.24),
            () => note("CRASH", 0, 0, 64, SUN),
            -0.08,
          );
          at2(400, 60, pop(t, Q.breaks + 0.42), () =>
            note("worth it", 0, 0, 40),
          );
        }
      }
    },
    // Capricorn: networking, with cake
    (t, r) => {
      const s = Math.sin(t * 13) * 9 * (r ? 0 : 1);
      if (!r) {
        person(230, 450, {
          hair: "short",
          s: 1.16,
          l: [-70, -30],
          r: [130, -120 + s],
        });
        person(540, 450, {
          hair: "curly",
          s: 0.86,
          l: [-134, -166 + s * 1.2],
          r: [60, -70],
        });
        box(96, 400, 110, 74, 10, WOOD);
        for (const d of [-1, 1])
          (path(
            [
              [384 + d * 58, 250],
              [384 + d * 78, 236],
            ],
            7,
            IVORY,
          ),
            path(
              [
                [384 + d * 54, 280],
                [384 + d * 78, 280],
              ],
              7,
              IVORY,
            ));
        at2(440, 64, pop(t, Q.firm), () => bubble(0, 0, "a pleasure.", 52));
      } else {
        bunting(8);
        for (const [x, y, c, k] of [
          [60, 160, RED, 0],
          [700, 150, BLUE, 1],
          [636, 210, SUN, 2],
        ])
          at2(x, y, pop(t, Q.birthday + k * 0.08), () =>
            balloon(0, 0, 44, c, t),
          );
        person(200, 450, {
          hair: "short",
          s: 1.16,
          l: [-70, -30],
          r: [104, -90],
        });
        box(66, 400, 110, 74, 10, WOOD);
        at2(
          196,
          112,
          pop(t, Q.birthday + 0.3),
          () => hat(0, 0, 0.9, BLUE),
          0.12,
        );
        person(390, 470, {
          hair: "curly",
          s: 0.68,
          l: [-96, -200],
          r: [96, -200],
        });
        at2(390, 272, pop(t, Q.birthday + 0.1), () => hat(0, 0, 0.7));
        box(480, 402, 190, 16, 6, IVORY);
        box(560, 416, 26, 40, 0, IVORY);
        cake(574, 402, t);
        at2(400, 122, pop(t, Q.birthday + 0.2), () =>
          note("Milo is 6!", 0, 0, 46),
        );
      }
    },
    // Aquarius: the only guest who gets it
    (t, r) => {
      if (!r)
        for (const [x, h] of [
          [330, "bob"],
          [250, "long"],
        ])
          person(x, 440, { hair: h, s: 0.8, l: [-60, -70], r: [60, -70] });
      else {
        for (const [x, h] of [
          [330, "bob"],
          [250, "long"],
        ]) {
          g.save();
          g.globalAlpha = 0.4;
          person(x, 440, { hair: h, s: 0.8, l: [-60, -70], r: [60, -70] });
          g.restore();
        }
        box(0, 0, W, H, 0, "#120a30", 0.62 * p(t, Q.only - 0.05, 0.2));
        const l = g.createRadialGradient(500, 250, 30, 500, 270, 330);
        l.addColorStop(0, "rgba(255,240,180,.95)");
        l.addColorStop(1, "rgba(255,200,110,0)");
        g.fillStyle = l;
        g.fillRect(0, 0, W, H);
      }
      box(500, 330, 200, 130, 26, "#7a1024");
      cat(600, 338, 0.95, t, r);
      person(420, 470, {
        hair: "bun",
        s: 1.05,
        tilt: 0.2,
        l: [-40, -70],
        r: [96, -150],
      });
      if (!r)
        at2(300, 66, pop(t, Q.talks), () =>
          bubble(40, 0, "your thoughts on time?", 38, 1),
        );
      else at2(626, 66, pop(t, Q.only + 0.2), () => bubble(0, 0, "go on.", 48));
    },
    // Pisces: the dentists are delighted
    (t, r) => {
      box(110, 16, 540, 76, 10, IVORY);
      words("DENTISTS\u2019 REUNION", 380, 70, 46, { fill: BLUE });
      const clap = Math.sin(t * 22) * 9;
      [
        [90, "bun"],
        [210, "short"],
        [560, "bob"],
        [680, "curly"],
      ].forEach(([x, h], k) => {
        person(x, 450, {
          hair: h,
          s: 0.88,
          tilt: r ? Math.sin(t * 7 + k) * 0.08 : k < 2 ? 0.08 : -0.08,
          l: r ? [-12 - clap, -190] : [-60, -70],
          r: r ? [12 + clap, -190] : [60, -70],
        });
        box(x - 46, 296, 92, 170, 14, IVORY, 0.92);
        box(x - 2, 296, 4, 170, 0, "#cdbfe6");
      });
      if (!r) {
        person(384, 456, {
          hair: "long",
          s: 1,
          tilt: 0.1 * Math.sin(t * 3),
          l: [-40, -130],
          r: [110, -240 + Math.sin(t * 9) * 18],
        });
        box(296, 290, 90, 84, 6, "#ffd3de");
        box(334, 290, 14, 84, 0, RED);
        circle(326, 284, 14, RED);
        circle(356, 284, 14, RED);
        at2(600, 132, pop(t, Q.wrong), () =>
          note("is Kim here?", 0, 0, 38, SUN),
        );
      } else {
        person(384, 474, {
          hair: "long",
          s: 1,
          l: [-126, -230],
          r: [126, -230],
        });
        g.save();
        g.translate(384, 376);
        g.fillStyle = IVORY;
        g.beginPath();
        g.moveTo(-44, -44);
        g.bezierCurveTo(-20, -62, -8, -40, 0, -40);
        g.bezierCurveTo(8, -40, 20, -62, 44, -44);
        g.bezierCurveTo(62, -12, 36, 10, 30, 52);
        g.bezierCurveTo(22, 66, 12, 18, 0, 18);
        g.bezierCurveTo(-12, 18, -22, 66, -30, 52);
        g.bezierCurveTo(-36, 10, -62, -12, -44, -44);
        g.fill();
        g.restore();
        at2(384, 126, pop(t, Q.stays + 0.15), () =>
          note("Dentist of the Year", 0, 0, 36, SUN),
        );
        for (let k = 0; k < 20; k++) {
          const c = t - Q.stays - RN(k) * 0.3;
          if (c > 0)
            box(
              RN(k + 31) * W,
              90 + c * (240 + RN(k + 9) * 160),
              12,
              22,
              4,
              [SUN, RED, BLUE][k % 3],
            );
        }
      }
    },
  ];

  // ---- the doors
  const LEAF = layer();
  (() => {
    const w = W / 2,
      G = GOLD,
      c = LEAF;
    const l = c.createLinearGradient(0, 0, w, 0);
    l.addColorStop(0, "#3b1760");
    l.addColorStop(1, "#5e2a8c");
    c.fillStyle = l;
    c.fillRect(0, 0, w, H);
    c.strokeStyle = G;
    c.lineWidth = 5;
    c.strokeRect(5, 5, w - 10, H - 10);
    for (const [y, h] of [
      [34, 210],
      [274, 142],
    ]) {
      c.fillStyle = "rgba(15,5,30,.35)";
      c.fillRect(48, y, w - 96, h);
      c.lineWidth = 4;
      c.strokeRect(48, y, w - 96, h);
      c.lineWidth = 1.5;
      c.strokeRect(62, y + 14, w - 124, h - 28);
    }
    c.fillStyle = G;
    c.translate(w / 2, 139);
    c.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8,
        d = k % 2 ? 18 : 62;
      c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    c.fill();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath();
    c.arc(w - 24, 252, 15, 0, TAU);
    c.fill();
  })();
  // Two leaves swing toward us: 0 is shut, 1 is wide open. x, y, w, h: the doorway.
  function doors(x, y, w, h, open) {
    const a = open * 1.93,
      c = Math.cos(a),
      s = Math.sin(a),
      lw = w / 2,
      n = 6;
    for (const d of [0, 1])
      for (let u = 0; u < lw; u += n) {
        const X0 = d ? x + w - u * c : x + u * c,
          k = 1 + 0.2 * s * (u / lw),
          hh = h * k;
        const sw = Math.abs(n * c) + 1.2,
          px = c * (d ? -1 : 1) >= 0 ? X0 : X0 - sw;
        g.drawImage(
          LEAF.canvas,
          (u / lw) * (W / 2),
          0,
          (n / lw) * (W / 2),
          H,
          px,
          y + (h - hh) * 0.6,
          sw,
          hh,
        );
        g.fillStyle = `rgba(12,4,24,${0.42 * s * (c > 0 ? 1 : 0.7)})`;
        g.fillRect(px, y + (h - hh) * 0.6, sw, hh);
      }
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
  function sign(t, s, i) {
    const [name, , a, at, b, bt] = SIGNS[i],
      r = t >= Q[bt] - 0.05 ? 1 : 0;
    back(t);
    wide(t, i % 2 ? s - 5 : s);
    // Aries kicks them open, Taurus takes a moment, Leo does it all again
    let open = out(p(t, s, i === 0 ? 0.16 : i === 1 ? 0.7 : 0.42));
    if (i === 4) {
      const c = Q.twice - 0.05;
      open =
        t < c - 0.3
          ? open
          : t < c
            ? 1 - ease(p(t, c - 0.3, 0.24))
            : out(p(t, c, 0.3));
    }
    const [c0, c1] = TONE[i % 4],
      glow = g.createRadialGradient(540, 430, 160, 540, 430, 700);
    glow.addColorStop(0, c0);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    g.save();
    g.globalAlpha = 0.4 * open;
    g.fillStyle = glow;
    g.fillRect(0, 0, 1080, 1130);
    g.restore();
    // the frame
    box(X - 26, Y - 26, W + 52, H + 40, 8, GOLD);
    box(X - 14, Y - 14, W + 28, H + 28, 4, "#2a0f48");
    g.save();
    g.beginPath();
    g.rect(X, Y, W, H);
    g.clip();
    const l = g.createRadialGradient(540, Y + 60, 20, 540, Y + H / 2, W * 0.62);
    l.addColorStop(0, c0);
    l.addColorStop(1, c1);
    g.fillStyle = l;
    g.fillRect(X, Y, W, H);
    g.translate(X, Y);
    for (let k = 0; k < 10; k++)
      box(k * 80, 0, 40, H, 0, "rgba(255,250,225,.07)");
    ROOM[i](t, i === 4 && t < Q.twice - 0.05 ? 0 : r);
    g.restore();
    doors(X, Y, W, H, open);
    box(X - 60, Y + H + 6, W + 120, 20, 6, GOLD);
    disc(i, 118, 104, 54 * pop(t, s));
    text(`${name} Rising`, 196, 134, 100, {
      align: "left",
      max: 650,
      ...inn(t, s, 0.1),
    });
    label(`${i + 1} / 12`, 1000, 126, 30, { align: "right", o: 0.8 });
    text(a, 540, 754, 76, inn(t, Q[at] - 0.05, 0.12));
    ital(b, 540, 850 + lift(t, Q[bt]), 104, {
      ...inn(t, Q[bt] - 0.05, 0.12),
      fill: GOLD,
    });
  }
  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      // she is behind the doors
      const o = 0.42 + 0.58 * out(p(t, 0, 0.9));
      if (o < 1) doors(0, 0, 1080, 1180, o);
      if (t < Q.at - E) {
        text("Your Rising sign", 540, 1300, 132);
        ital("is how you walk into a room.", 540, 1430, 104, {
          fill: GOLD,
          ...inn(t, Q.how - 0.05, 0.15),
        });
      } else if (t < Q.im - E)
        ital(
          "I\u2019m at the door.",
          540,
          1390 + lift(t, Q.at),
          140,
          inn(t, Q.at - 0.05, 0.12),
        );
      else
        ital("I\u2019m Daisy.", 540, 1400 + lift(t, Q.im), 160, {
          ...inn(t, Q.im - 0.05, 0.15),
          fill: GOLD,
        });
    } else if (k <= 12) sign(t, s, k - 1);
    else
      ending(t, s, {
        says: "Find your Rising.",
        tag: "THE SIGN ON THE EASTERN HORIZON",
        dim: () => 0.35,
        extra(cx, cy, R, u) {
          // east is on the left; the Rising sign is the one crossing that edge
          const i = Math.floor(SKY.asc / 30),
            top = SKY.asc + 270,
            q = p(t, s + 0.3, 0.3);
          g.save();
          g.globalAlpha = q * (0.45 + 0.15 * Math.sin(t * 5));
          g.fillStyle = GOLD;
          g.beginPath();
          g.arc(cx, cy, R, ang(i * 30, top), ang(i * 30 + 30, top), true);
          g.arc(cx, cy, R * 0.84, ang(i * 30 + 30, top), ang(i * 30, top));
          g.fill();
          g.restore();
          line(
            [cx, cy],
            pt(SKY.asc, top, cx, cy, R * mix(0.5, 1.02, q)),
            8,
            PALE,
            q * u,
          );
          spark(...pt(SKY.asc, top, cx, cy, R * 1.02), 40, q, PALE);
          text("You\u2019ll need your birth time.", 540, 1345, 92, {
            o: p(t, s + 0.05, 0.2) * (1 - p(t, Q.see - 0.16, 0.1)),
          });
        },
      });
  }
  return {
    CUT,
    scene,
    cover: ["ALL 12 SIGNS", "Your Rising Sign", "According to Daisy", 1565],
    smile: 47.4,
  };
}

await daisyVideo({
  post: "daisy-rising-signs",
  color: true,
  film,
  sound(fx, Q) {
    fx.whoosh(0, 0.8, 0.3);
    fx.chime(0.5, 0.03);
    fx.boom(Q.aries, false);
    for (const c of "aries taurus gemini cancer leo virgo libra scorpio sag cap aqua pisces".split(
      " ",
    )) {
      fx.whoosh(Q[c] - 0.16, 0.4, 0.24);
      fx.snap(Q[c] - 0.02, 0.2);
    }
    for (const c of "already chair forty adopts straightens everyones knows breaks birthday only stays".split(
      " ",
    ))
      fx.snap(Q[c], 0.3);
    fx.snap(Q.twice - 0.1, 0.4);
    fx.whoosh(Q.twice - 0.05, 0.3, 0.28);
    fx.chime(Q.twice, 0.035);
    fx.boom(Q.breaks + 0.2, false);
    fx.chime(Q.birthday, 0.03);
    fx.whoosh(Q.need - 0.2, 0.45, 0.3);
    fx.chime(Q.atlas, 0.035);
  },
});
