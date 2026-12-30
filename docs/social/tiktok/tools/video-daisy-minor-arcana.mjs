// "The Minor Arcana, Explained by Daisy" (evergreen): the scenes and sound cues. Everything shared is in
// lib/daisy.mjs. The cards are the app's free Traditional deck, copied into the post's cards folder:
// ace (0), five (4), ten (9), page, knight, queen and king (10 to 13) of each suit, the back, and one
// sheet of all 56 Minor cards. The Ten of Swords is left out.
// Usage: node docs/social/tiktok/tools/video-daisy-minor-arcana.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import { POSTS, webp } from "./lib/card-video.mjs";
import { daisyVideo } from "./lib/daisy.mjs";

const CARDS = path.join(POSTS, "daisy-minor-arcana/cards");
const ART = Object.fromEntries(
  fs.readdirSync(CARDS).map((f) => [f.slice(0, -5), webp(path.join(CARDS, f))]),
);

/* global Q, ART */
function film() {
  // suit, meaning, punchline, tint, the cards fanned behind its ace
  const SUITS = [
    ["cups", "Feelings.", "All of them.", "#9cc4ff", [12, 9, 10, 13]],
    ["wands", "Passion projects.", "Plural.", "#ffb27a", [13, 11, 10, 12]],
    ["swords", "Thoughts.", "At 3 a.m.", "#d5dcf2", [13, 11, 10, 12]],
    ["pentacles", "Money.", "And the dishes.", "#a9e2a0", [13, 9, 10, 12]],
  ];
  const NUMS = [
    ["n1", "Ace", "It begins.", "cups-0", 1],
    ["n5", "Five", "It wobbles.", "cups-4", 5],
    ["n10", "Ten", "It\u2019s complete.", "cups-9", 10],
  ];
  const FACES = [
    ["page", "Page", "learns.", "wands-10"],
    ["knight", "Knight", "charges.", "wands-11"],
    ["queen", "Queen", "knows.", "wands-12"],
    ["king", "King", "decides.", "wands-13"],
  ];
  const IMG = {};
  for (const k in ART) {
    const i = (IMG[k] = new Image());
    i.src = ART[k];
    i.style.display = "none";
    document.body.append(i);
  }
  const RING = [];
  for (const n of [0, 12, 10, 13, 11])
    for (const s of SUITS) RING.push(`${s[0]}-${n}`);
  RING.push("cups-9", "pentacles-9");

  const SCENES = [
    ["hook", 0],
    ["suits", Q.suits],
    ...SUITS.map((s) => ["suit", Q[s[0]], s]),
    ["nums", Q.nums],
    ...NUMS.map((n) => ["num", Q[n[0]], n]),
    ["faces", Q.faces],
    ["combine", Q.combine],
    ["knightCups", Q.kc],
    ["queenSwords", Q.qs],
    ["end", Q.draw],
  ];
  const CUT = SCENES.map((s) => Math.max(0, s[1] - E));

  function card(
    key,
    x,
    y,
    w,
    { rot = 0, sx = 1, o = 1, glow = 0, dim = 0 } = {},
  ) {
    if (o <= 0 || w <= 0) return;
    const h = w * 1.6;
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.rotate(rot);
    g.scale(Math.max(0.02, Math.abs(sx)), 1);
    g.shadowColor = glow ? `rgba(255,214,120,${glow})` : "rgba(6,2,14,.85)";
    g.shadowBlur = glow ? w * 0.22 : w * 0.1;
    g.drawImage(IMG[key], -w / 2, -h / 2, w, h);
    if (dim) {
      g.shadowBlur = 0;
      g.fillStyle = `rgba(14,6,28,${dim})`;
      g.beginPath();
      g.roundRect(-w / 2, -h / 2, w, h, w * 0.05);
      g.fill();
    }
    g.restore();
  }
  // a card's painting, soft and slowly moving, fills the top of the frame and fades out above Daisy
  const S = layer();
  const soft = {};
  function wash(key, t, s, o = 1) {
    if (!soft[key]) {
      const c = document.createElement("canvas");
      c.width = 54;
      c.height = 62;
      const q = c.getContext("2d");
      q.filter = "blur(2px)";
      q.drawImage(IMG[key], 40, 60, 520, 600, -3, -3, 60, 68);
      soft[key] = c;
    }
    S.globalCompositeOperation = "source-over";
    S.clearRect(0, 0, 1080, 1920);
    S.imageSmoothingQuality = "high";
    const z = 1.06 + (t - s) * 0.035;
    S.drawImage(soft[key], 540 - 620 * z, 480 - 660 * z, 1240 * z, 1320 * z);
    S.fillStyle = "rgba(20,8,40,.42)";
    S.fillRect(0, 0, 1080, 1300);
    S.globalCompositeOperation = "destination-in";
    const m = S.createLinearGradient(0, 0, 0, 1060);
    m.addColorStop(0, "#000");
    m.addColorStop(0.62, "#000");
    m.addColorStop(1, "rgba(0,0,0,0)");
    S.fillStyle = m;
    S.fillRect(0, 0, 1080, 1920);
    g.save();
    g.globalAlpha = o;
    g.drawImage(S.canvas, 0, 0);
    g.restore();
  }
  function ring(cx, cy, r, w, turn, { fade = 0, show = 1 } = {}) {
    RING.forEach((key, i) => {
      const a = (i / RING.length) * TAU - Math.PI / 2 + turn,
        q = out(p(show * 1.7, i * 0.032, 0.35)),
        k = fade ? 1 - p(Math.sin(a), 0.1, 0.3) : 1,
        d = r * (1.25 - 0.25 * q);
      card(key, cx + Math.cos(a) * d, cy + Math.sin(a) * d, w, {
        rot: a + Math.PI / 2,
        o: k * q,
      });
    });
  }
  const said = (t, a, y, s1, s2, b) => {
    text(s1, 540, y, 84, inn(t, a, 0.12));
    ital(s2, 540, y + 112 + lift(t, b), 116, {
      ...inn(t, b, 0.12),
      fill: GOLD,
    });
  };
  // two chips that meet: the face's job and the suit's subject
  function sum(t, s, a, b) {
    const u = out(p(t, s, 0.3));
    for (const [w, x, c] of [
      [a, mix(-260, 285, u), IVORY],
      [b, mix(1340, 795, u), GOLD],
    ]) {
      box(x - 205, 62, 410, 84, 42, c);
      words(w, x, 118, 38, { max: 370 });
    }
    text("+", 540, 126, 84, { o: p(t, s + 0.2, 0.15) });
  }

  const DRAW = {
    hook(t) {
      close(t, 0, { halo: 0 });
      ring(540, 660, 500, 108, -t * 0.09, { fade: 1, show: p(t, 0, 1) + 0.25 });
      if (t < Q.im - E) {
        text("56 cards", 540, 1330, 178);
        ital("Memorize none.", 540, 1475 + lift(t, Q.none), 124, {
          ...inn(t, Q.none - 0.05, 0.15),
          fill: GOLD,
        });
      } else if (t < Q.meet - E)
        ital("I\u2019m Daisy.", 540, 1400 + lift(t, Q.im), 160, {
          ...inn(t, Q.im - 0.05, 0.12),
          fill: GOLD,
        });
      else {
        label("MEET THE", 540, 1270, 36, inn(t, Q.meet, 0.15));
        text(
          "Minor Arcana",
          540,
          1425 + lift(t, Q.meet),
          178,
          inn(t, Q.meet - 0.05, 0.12),
        );
      }
    },
    suits(t, s) {
      wide(t, s);
      SUITS.forEach((u, i) => {
        const q = pop(t, s + i * 0.09);
        card(
          `${u[0]}-0`,
          153 + i * 258,
          420 + Math.sin(t * 2 + i) * 8,
          236 * q,
          { glow: 0.5 },
        );
      });
      text("Four suits.", 540, 800, 124, inn(t, s, 0.12));
    },
    suit(t, s, [suit, means, punch, tint, fan]) {
      wash(`${suit}-0`, t, s);
      wide(t, s);
      const b = Q[`${suit}2`] - 0.05,
        m = out(p(t, b, 0.16)) * Math.exp(-Math.max(0, t - b) * 3);
      fan.forEach((n, i) => {
        const q = out(p(t, s + 0.05 + i * 0.05, 0.35)),
          d = [-1, 1, -2, 2][i];
        if (Math.abs(d) < 2) return;
        card(`${suit}-${n}`, 540 + d * 205 * q, 400 + 46 * q, 250, {
          rot: d * 0.09 * q,
          dim: 0.35,
        });
      });
      fan.slice(0, 2).forEach((n, i) => {
        const q = out(p(t, s, 0.35)),
          d = i ? 1 : -1;
        card(`${suit}-${n}`, 540 + d * 235 * q, 400 + 14 * q, 290, {
          rot: d * 0.07 * q,
          dim: 0.15,
        });
      });
      card(
        `${suit}-0`,
        540,
        385,
        340 * mix(0.8, 1, out(p(t, s, 0.3))) * (1 + 0.06 * m),
        { glow: 0.6 },
      );
      const on = t > b ? 1 : 0;
      if (suit === "cups")
        for (let k = 0; k < 14; k++)
          heart(
            70 + RN(k) * 940,
            720 - (((t - b) * (170 + RN(k + 4) * 160) + k * 77) % 660),
            14 + RN(k + 2) * 16,
            "#ff8fb0",
            on * 0.9,
          );
      if (suit === "wands")
        for (let k = 0; k < 16; k++)
          spark(
            80 + RN(k) * 920,
            80 + RN(k + 9) * 600,
            34 * Math.max(0, Math.sin((t - b) * 7 + k * 1.7)),
            on,
            PALE,
          );
      if (suit === "swords" && on)
        at2(540, 566, pop(t, b), () => {
          box(-150, -58, 300, 116, 26, "#0c0820");
          text("3:00", -22, 28, 78, {
            font: UI,
            fill: "#ff6b6b",
            shadow: 0,
            o: Math.sin(t * 9) > -0.6 ? 1 : 0.35,
          });
          text("AM", 105, 28, 32, { font: UI, fill: "#ff6b6b", shadow: 0 });
        });
      if (suit === "pentacles")
        for (let k = 0; k < 16; k++) {
          const x = 70 + RN(k) * 940,
            y = 730 - (((t - b) * (120 + RN(k + 4) * 130) + k * 71) % 680),
            r = 14 + RN(k + 2) * 30;
          circle(x, y, r, "rgba(210,235,255,.28)", on);
          arc(x, y, r, 3, "#eaf6ff", on * 0.9);
          circle(x - r * 0.35, y - r * 0.35, r * 0.18, "#fff", on);
        }
      label(suit.toUpperCase(), 540, 728, 46, {
        ...inn(t, s, 0.1),
        fill: tint,
      });
      text(means, 540, 822, 92, inn(t, Q[`${suit}1`] - 0.05, 0.12));
      ital(punch, 540, 928 + lift(t, b), 112, {
        ...inn(t, b, 0.12),
        fill: GOLD,
      });
    },
    nums(t, s) {
      wash("cups-9", t, s, 0.8);
      wide(t, s);
      const im = IMG.minor,
        w = im.naturalWidth / 14,
        h = im.naturalHeight / 4;
      for (let k = 0; k < 10; k++) {
        const q = out(p(t, s + k * 0.05, 0.3));
        g.save();
        g.globalAlpha = q;
        g.drawImage(
          im,
          k * w,
          h,
          w,
          h,
          48 + (k % 5) * 200,
          100 + (k > 4) * 305 + 30 * (1 - q),
          184,
          294,
        );
        g.restore();
      }
      said(t, s, 800, "Numbers say", "how far along.", Q.far - 0.05);
    },
    num(t, s, [, name, says, key, n]) {
      wash(key, t, s);
      wide(t, s);
      const wob =
        n === 5
          ? Math.sin((t - s) * 13) *
            0.13 *
            Math.exp(-Math.max(0, t - Q.n5b) * 1.6) *
            p(t, Q.n5b - 0.1, 0.1)
          : 0;
      card(key, 540, 385, 350 * mix(0.75, 1, out(p(t, s, 0.3))), {
        glow: 0.6,
        rot: wob,
      });
      if (n === 10)
        for (let k = 0; k < 14; k++)
          spark(
            90 + RN(k) * 900,
            100 + RN(k + 9) * 560,
            34 * Math.max(0, Math.sin(t * 6 + k * 1.9)),
            p(t, Q.n10b, 0.2),
            PALE,
          );
      // ten pips, filled as far as this number
      const from = n === 10 ? 5 : n === 5 ? 1 : 0,
        f = mix(from, n, out(p(t, s, 0.4)));
      for (let k = 0; k < 10; k++) {
        const x = 135 + k * 90;
        circle(x, 714, 17, "rgba(255,243,214,.22)");
        circle(x, 714, 17 * cl(f - k), GOLD);
      }
      text(name, 540, 812, 86, inn(t, s, 0.1));
      ital(says, 540, 924 + lift(t, Q[`n${n}b`]), 120, {
        ...inn(t, Q[`n${n}b`] - 0.05, 0.12),
        fill: GOLD,
      });
    },
    faces(t, s) {
      const now = FACES.filter((f) => t >= Q[f[0]] - E).length - 1;
      wash(FACES[Math.max(0, now)][3], t, s);
      wide(t, s);
      FACES.forEach(([k, , , key], i) => {
        const q = out(p(t, s + i * 0.07, 0.3)),
          up =
            out(p(t, Q[k] - E, 0.2)) *
            (1 - (i < 3 ? out(p(t, Q[FACES[i + 1][0]] - E, 0.2)) : 0)),
          dash = i === 1 ? Math.sin(p(t, Q.knight2 - 0.05, 0.5) * Math.PI) : 0;
        FACES[i].q = [
          key,
          190 + i * 233.4 + dash * 90,
          420 - 20 * up + 40 * (1 - q),
          mix(214, 350, up),
          {
            o: q,
            glow: 0.6 * up,
            dim: now < 0 ? 0 : 0.5 * (1 - up),
            rot: dash * 0.12,
          },
          up,
        ];
      });
      // the one speaking is drawn last, in front
      for (const f of [...FACES].sort((a, b) => a.q[5] - b.q[5])) {
        const [key, x, ...rest] = f.q;
        card(key, Math.min(890, Math.max(190, x)), ...rest);
      }
      if (now < 0) said(t, s, 800, "Faces say", "who.", Q.who - 0.05);
      else {
        const [k, name, does] = FACES[now];
        text(name, 540, 812, 92, inn(t, Q[k] - E, 0.08));
        ital(does, 540, 924 + lift(t, Q[`${k}2`]), 124, {
          ...inn(t, Q[`${k}2`] - 0.05, 0.1),
          fill: GOLD,
        });
      }
    },
    combine(t, s) {
      wash("back", t, s, 0.8);
      wide(t, s);
      const u = out(p(t, s, 0.5));
      card("back", mix(120, 385, u), 420, 300, { rot: -0.1 * u });
      card("back", mix(960, 695, u), 420, 300, { rot: 0.1 * u });
      at2(540, 420, pop(t, s + 0.25), () => {
        circle(0, 0, 78, GOLD);
        words("+", 0, 44, 124);
      });
      text("Now combine.", 540, 830, 124, inn(t, s, 0.1));
    },
    knightCups(t, s) {
      wash("cups-11", t, s);
      wide(t, s);
      const d = Q.duck - 0.05,
        r = p(t, d, 0.55),
        z = out(p(t, s, 0.3));
      sum(t, s, "KNIGHT: CHARGES", "CUPS: FEELINGS");
      if (t > Q.charge)
        for (let k = 0; k < 10; k++)
          heart(
            90 + k * 100,
            660 - (((t - Q.charge) * 220 + RN(k) * 500) % 480),
            20 + RN(k + 3) * 14,
            "#ff8fb0",
            0.85,
          );
      card(
        "cups-11",
        540 + Math.sin(r * Math.PI) * -110,
        440 + Math.sin(r * Math.PI) * -30,
        330 * z * (1 + 0.32 * Math.sin(r * Math.PI)),
        { glow: 0.6, rot: Math.sin(r * Math.PI) * -0.22 },
      );
      if (t < d)
        said(
          t,
          s,
          800,
          "Knight of Cups?",
          "Charging into feelings.",
          Q.charge - 0.05,
        );
      else ital("Duck.", 540, 905, 210 * pop(t, d) + 1, { fill: GOLD });
    },
    queenSwords(t, s) {
      wash("swords-12", t, s);
      wide(t, s);
      sum(t, s, "QUEEN: KNOWS", "SWORDS: THOUGHTS");
      const z = out(p(t, s, 0.3)),
        k = Q.think - 0.05;
      card("swords-12", 540, 440, 330 * z, { glow: 0.6 });
      // your thought, already read
      at2(842, 330, pop(t, k), () => {
        circle(-118, 92, 12, IVORY);
        circle(-88, 66, 20, IVORY);
        box(-104, -62, 230, 118, 58, IVORY);
        words("she knows", 11, 11, 39);
      });
      said(
        t,
        s,
        800,
        "Queen of Swords?",
        "Knows what you\u2019re thinking.",
        k,
      );
    },
    end(t, s) {
      back(t, 0.25);
      const u = out(p(t, s, 0.8)),
        cy = 690,
        r = 262,
        size = r * 2 * mix(1.5, 1.62, ease(p(t, Q.allEnd - 0.6, 2.4)));
      ring(540, cy, 420, 112, t * 0.05 + (1 - u) * 0.8, { show: u + 0.2 });
      daisy(540 - size / 2, cy - size * 0.36, size, { circle: [540, cy, r] });
      arc(540, cy, r, 7, GOLD);
      text("Draw yours.", 540, 1345 + lift(t, s), 122, inn(t, s, 0.2));
      label(
        "CELESTIAL ATLAS",
        540,
        1450 + lift(t, Q.atlas),
        58,
        inn(t, Q.atlas - 0.1, 0.3),
      );
      text("celestialatlas.app", 540, 1540, 66, {
        ...inn(t, Q.atlas + 0.4, 0.3),
        font: UI,
      });
    },
  };
  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      [kind, , arg] = SCENES[k];
    back(t);
    DRAW[kind](t, CUT[k], arg);
  }
  return {
    CUT,
    scene,
    halo: () => ring(540, 640, 500, 112, 0, { fade: 1 }),
    cover: ["56 CARDS, 4 SUITS", "Minor Arcana", "Explained by Daisy", 1565],
    smile: 39.8,
  };
}

await daisyVideo({
  post: "daisy-minor-arcana",
  color: true,
  data: { ART },
  film,
  sound(fx, Q) {
    fx.whoosh(0, 0.8, 0.3);
    fx.snap(Q.none, 0.3);
    fx.chime(Q.meet, 0.035);
    for (const c of [Q.suits, Q.nums, Q.faces, Q.combine]) {
      fx.whoosh(c - 0.2, 0.45, 0.32);
      fx.boom(c, false);
    }
    for (const s of ["cups", "wands", "swords", "pentacles"]) {
      fx.whoosh(Q[s] - 0.14, 0.3, 0.2);
      fx.snap(Q[`${s}2`], 0.3);
    }
    for (const n of [1, 5, 10]) fx.whoosh(Q[`n${n}`] - 0.14, 0.3, 0.2);
    fx.snap(Q.n5b, 0.3);
    for (const c of [Q.n10b, Q.wands2, Q.queen2, Q.atlas]) fx.chime(c, 0.03);
    for (const f of ["page", "knight", "queen", "king"]) fx.snap(Q[f], 0.26);
    fx.whoosh(Q.knight2, 0.4, 0.28);
    fx.whoosh(Q.kc - 0.1, 0.3, 0.22);
    fx.whoosh(Q.duck - 0.1, 0.5, 0.4);
    fx.boom(Q.duck + 0.12, false);
    fx.whoosh(Q.qs - 0.1, 0.3, 0.22);
    fx.snap(Q.think, 0.3);
    fx.whoosh(Q.draw - 0.2, 0.45, 0.3);
  },
});
