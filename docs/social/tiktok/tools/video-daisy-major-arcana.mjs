// "The Major Arcana, Explained by Daisy" (evergreen): the scenes and sound cues. Everything shared is in
// lib/daisy.mjs. The cards are the app's free Traditional deck, copied into the post's cards folder:
// the Major Arcana, the card back, and one sheet of the 56 Minor cards. Card 13 stays face down and card 12
// is not named, so the post stays clear of TikTok's filters.
// Usage: node docs/social/tiktok/tools/video-daisy-major-arcana.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import { POSTS, webp } from "./lib/card-video.mjs";
import { daisyVideo } from "./lib/daisy.mjs";

const CARDS = path.join(POSTS, "daisy-major-arcana/cards");
const ART = Object.fromEntries(
  fs.readdirSync(CARDS).map((f) => [f.slice(0, -5), webp(path.join(CARDS, f))]),
);

/* global Q, ART */
function film() {
  // name on screen, meaning
  const MEAN = [
    ["The Fool", "Leap."],
    ["The Magician", "Start."],
    ["The High Priestess", "Listen."],
    ["The Empress", "Grow."],
    ["The Emperor", "Build."],
    ["The Hierophant", "Learn."],
    ["The Lovers", "Choose."],
    ["The Chariot", "Go."],
    ["Strength", "Gently."],
    ["The Hermit", "Alone, on purpose."],
    ["The Wheel", "It turns."],
    ["Justice", "Own it."],
    ["Twelve", "Hang on."],
    ["Thirteen", "Plot twist."],
    ["Temperance", "Breathe."],
    ["The Devil", "That chain is loose."],
    ["The Tower", "It had to go."],
    ["The Star", "Hope."],
    ["The Moon", "Look again."],
    ["The Sun", "Yes."],
    ["Judgement", "Wake up."],
    ["The World", "You made it."],
  ];
  const ACTS = [
    ["ACT ONE", "You meet the world.", 1, "act1", "world"],
    ["ACT TWO", "You meet yourself.", 8, "act2", "self"],
    ["ACT THREE", "You meet the truth.", 15, "act3", "truth"],
  ];
  const IMG = {};
  for (const k in ART) {
    const i = (IMG[k] = new Image());
    i.src = ART[k];
    i.style.display = "none";
    document.body.append(i);
  }
  const face = (i) => IMG[i] || IMG.back;
  const RATIO = 1.6;

  // the running order: hook, everyday, the Fool, then an act title before each seven
  const SCENES = [
    ["hook", 0],
    ["life", Q.life],
    ["card", Q.k0, 0],
  ];
  for (const a of ACTS) {
    SCENES.push(["act", Q[a[3]], a]);
    for (let i = a[2]; i < a[2] + 7; i++) SCENES.push(["card", Q[`k${i}`], i]);
  }
  SCENES.push(["zero", Q.zero], ["read", Q.one], ["end", Q.draw]);
  const CUT = SCENES.map((s) => Math.max(0, s[1] - E));

  function card(
    im,
    x,
    y,
    w,
    { rot = 0, sx = 1, o = 1, glow = 0, dim = 0 } = {},
  ) {
    if (o <= 0 || w <= 0) return;
    const h = w * RATIO;
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.rotate(rot);
    g.scale(Math.max(0.02, Math.abs(sx)), 1);
    g.shadowColor = glow ? `rgba(255,214,120,${glow})` : "rgba(6,2,14,.85)";
    g.shadowBlur = glow ? w * 0.22 : w * 0.1;
    g.drawImage(im, -w / 2, -h / 2, w, h);
    if (dim) {
      g.shadowBlur = 0;
      g.fillStyle = `rgba(14,6,28,${dim})`;
      g.beginPath();
      g.roundRect(-w / 2, -h / 2, w, h, w * 0.05);
      g.fill();
    }
    g.restore();
  }
  // The painting itself fills the top of the frame, soft and slowly moving, and fades out above Daisy.
  const S = layer();
  const soft = {};
  function wash(i, t, s, o = 1) {
    const im = face(i);
    if (!soft[i]) {
      const c = document.createElement("canvas");
      c.width = 54;
      c.height = 62;
      const q = c.getContext("2d");
      q.filter = "blur(2px)";
      q.drawImage(im, 40, 60, 520, 600, -3, -3, 60, 68);
      soft[i] = c;
    }
    S.globalCompositeOperation = "source-over";
    S.clearRect(0, 0, 1080, 1920);
    S.imageSmoothingQuality = "high";
    const z = 1.06 + (t - s) * 0.035;
    S.drawImage(soft[i], 540 - 620 * z, 480 - 660 * z, 1240 * z, 1320 * z);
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
  // where we are: 22 small marks, in their acts
  function track(i, t, s) {
    const X = (k) =>
      92 + k * 39.6 + (k > 0) * 20 + (k > 7) * 20 + (k > 14) * 20;
    for (let k = 0; k < 22; k++) {
      const on = k <= i,
        me = k === i;
      box(
        X(k) - 13,
        74,
        26,
        me ? 16 : 10,
        5,
        me ? IVORY : on ? GOLD : "rgba(255,243,214,.28)",
      );
      if (me) spark(X(k), 82, 30 * (1 - p(t, s, 0.5)) + 1, 1, IVORY);
    }
  }
  // Majors in a ring. turn: radians; the lower part can fade out behind Daisy's shoulders.
  function ring(cx, cy, r, w, turn, { fade = 0, show = 1, o = 1 } = {}) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU - Math.PI / 2 + turn,
        q = out(p(show * 1.7, i * 0.032, 0.35));
      const k = fade ? 1 - p(Math.sin(a), 0.1, 0.3) : 1;
      card(
        face(i),
        cx + Math.cos(a) * r * (1.25 - 0.25 * q),
        cy + Math.sin(a) * r * (1.25 - 0.25 * q),
        w,
        { rot: a + Math.PI / 2, o: o * k * q },
      );
    }
  }
  const said = (t, a, y, s1, s2, b) => {
    text(s1, 540, y, 84, inn(t, a, 0.14));
    ital(s2, 540, y + 112 + lift(t, b), 112, {
      ...inn(t, b, 0.14),
      fill: GOLD,
    });
  };

  const DRAW = {
    hook(t) {
      close(t, 0, { halo: 0 });
      ring(540, 660, 500, 108, -t * 0.09, { fade: 1, show: p(t, 0, 1) + 0.25 });
      if (t < Q.im - E) {
        text("78 cards", 540, 1330, 178);
        ital("22 of them run the place.", 540, 1465 + lift(t, Q.n22), 104, {
          ...inn(t, Q.n22 - 0.05, 0.15),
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
          "Major Arcana",
          540,
          1425 + lift(t, Q.meet),
          178,
          inn(t, Q.meet - 0.05, 0.12),
        );
      }
    },
    life(t, s) {
      wide(t, s);
      const b = out(p(t, Q.big - 0.1, 0.45));
      // 56 everyday cards, then the 22 in front of them
      const M = IMG.minor,
        cw = M.naturalWidth / 14,
        ch = M.naturalHeight / 4;
      for (let k = 0; k < 56; k++) {
        const c = k % 14,
          r = Math.floor(k / 14),
          q = out(p(t, s + c * 0.02 + r * 0.05, 0.3));
        g.save();
        g.globalAlpha = q * mix(1, 0.2, b);
        g.drawImage(
          M,
          c * cw,
          r * ch,
          cw,
          ch,
          57 + c * 69.5,
          140 + r * 126 + 30 * (1 - q),
          62,
          99 * 1.0,
        );
        g.restore();
      }
      for (let k = 0; k < 22; k++) {
        const q = pop(t, Q.big - 0.1 + k * 0.022),
          c = k % 11,
          r = Math.floor(k / 11);
        if (q)
          card(face(k), 95 + c * 89, 262 + r * 250, 128 * q, {
            glow: 0.5,
            rot: Math.sin(t * 1.4 + k) * 0.03,
          });
      }
      label(b < 0.5 ? "56 MINOR CARDS" : "22 MAJOR CARDS", 540, 92, 32);
      said(t, s, 760, "Everyday life.", "The big chapters.", Q.big - 0.05);
    },
    card(t, s, i) {
      wash(i, t, s);
      wide(t, s);
      const at = Q[`w${i}`] - 0.05,
        u = out(p(t, s, 0.34)),
        w = 372,
        y = 420;
      // the last card leaves to the left, the next one waits face down on the right
      if (i)
        card(face(i - 1), mix(540, 118, u), y + 10 * u, mix(w, 262, u), {
          rot: -0.07 * u,
          dim: 0.5 * u,
        });
      if (i < 21)
        card(IMG.back, mix(1240, 962, u), y + 10, 262, {
          rot: 0.07,
          dim: 0.42,
        });
      const flip = p(t, s, 0.3),
        turned = flip > 0.5,
        m = out(p(t, at, 0.16)),
        big = 1 + 0.06 * m * Math.exp(-(t - at) * 3) + (t - s) * 0.008;
      let sx = Math.cos(flip * Math.PI),
        rot = Math.sin(t * 1.6) * 0.008,
        x = mix(962, 540, u),
        yy = y,
        im = turned ? face(i) : IMG.back;
      if (i === 0)
        ((yy -= Math.sin(p(t, at, 0.55) * Math.PI) * 120),
          (rot += Math.sin(p(t, at, 0.55) * TAU) * 0.14));
      if (i === 7)
        ((x += Math.sin(p(t, at, 0.4) * Math.PI) * 90),
          (rot += Math.sin(p(t, at, 0.4) * Math.PI) * 0.09));
      if (i === 10) rot += Math.sin(p(t, at, 0.7) * TAU) * 0.16;
      if (i === 12) rot += ease(p(t, at, 0.45)) * Math.PI;
      if (i === 13) sx = Math.cos(p(t, at, 0.6) * TAU * 1) || 1;
      if (i === 16)
        x +=
          Math.sin(t * 90) * 16 * Math.exp(-Math.max(0, t - at) * 5) * (t > at);
      if (i === 19) {
        const l = g.createRadialGradient(x, y, 150, x, y, 540);
        l.addColorStop(0, `rgba(255,222,120,${0.75 * m})`);
        l.addColorStop(1, "rgba(255,200,90,0)");
        g.fillStyle = l;
        g.fillRect(0, 0, 1080, 960);
      }
      card(im, x, yy, w * mix(0.7, 1, u) * big, {
        rot,
        sx: turned || i === 13 ? Math.abs(sx) : sx,
        glow: 0.35 + 0.4 * m,
      });
      if (i === 13)
        at2(
          x,
          yy,
          1,
          () =>
            g.scale(Math.max(0.02, Math.abs(sx)), 1) ||
            box(-105, -62, 210, 124, 18, "#2a0f48") ||
            text("XIII", 0, 34, 100, { fill: GOLD }),
        );
      if (i === 6)
        for (let k = 0; k < 6; k++)
          heart(
            330 + k * 84,
            640 - (((t - at) * 160 + k * 60) % 420),
            18,
            "#ff9db8",
            t > at ? 0.85 : 0,
          );
      if (i === 17 || i === 21 || i === 1)
        for (let k = 0; k < 12; k++)
          spark(
            260 + RN(k) * 560,
            110 + RN(k + 9) * 600,
            26 * Math.max(0, Math.sin(t * 5 + k * 1.9)),
            m,
            PALE,
          );
      track(i, t, s);
      const [name, says] = MEAN[i];
      text(name, 540, 800, 78, inn(t, s, 0.1));
      ital(says, 540, 908 + lift(t, at), 122, {
        ...inn(t, at, 0.12),
        fill: GOLD,
      });
    },
    act(t, s, [n, line, from, , word]) {
      wash(from + 3, t, s, 0.8);
      wide(t, s);
      for (let k = 0; k < 7; k++) {
        const q = out(p(t, s + k * 0.05, 0.35)),
          a = (k - 3) * 0.13 * q;
        card(
          IMG.back,
          540 + Math.sin(a) * 1100,
          1500 - Math.cos(a) * 1100 + 60 * (1 - q),
          236,
          { rot: a, o: q },
        );
      }
      track(from - 1, t, s - 1);
      label(n, 540, 756, 58, inn(t, s, 0.1));
      ital(line, 540, 880 + lift(t, Q[word]), 118, {
        ...inn(t, Q[word] - 0.05, 0.12),
        fill: GOLD,
      });
    },
    zero(t, s) {
      wash(0, t, s);
      wide(t, s);
      const q = ease(p(t, s, 0.9));
      ring(540, 398, 266, 78, -(1 - q) * TAU * 0.6, { o: 0.95 });
      card(face(0), 540, 398, 206 * mix(0.6, 1, out(p(t, s + 0.3, 0.4))), {
        glow: 0.7,
      });
      text("And then,", 540, 800, 78, inn(t, s, 0.1));
      ital("back to zero.", 540, 908 + lift(t, Q.back), 122, {
        ...inn(t, Q.back - 0.05, 0.12),
        fill: GOLD,
      });
    },
    read(t, s) {
      wash(t < Q.three - E ? 17 : 16, t, s);
      wide(t, s);
      const three = t >= Q.three - E,
        a = three ? Q.three : s,
        M = IMG.minor,
        cw = M.naturalWidth / 14,
        ch = M.naturalHeight / 4;
      [0, 1, 2].forEach((k) => {
        const q = out(p(t, a + k * 0.08, 0.3)),
          x = 540 + (k - 1) * 326,
          big = three || k === 1;
        if (big)
          card(face([16, three ? 18 : 17, 21][k]), x, 410 + 40 * (1 - q), 300, {
            o: q,
            glow: 0.65,
            rot: (k - 1) * 0.03,
          });
        else {
          g.save();
          g.globalAlpha = q * 0.6;
          g.drawImage(
            M,
            (k ? 2 : 5) * cw,
            (k ? 3 : 1) * ch,
            cw,
            ch,
            x - 125,
            210 + 40 * (1 - q),
            250,
            400,
          );
          g.restore();
        }
      });
      if (!three)
        said(t, s, 790, "One in your reading?", "Listen.", Q.listen - 0.05);
      else said(t, Q.three - E, 790, "Three?", "Sit down.", Q.sit - 0.05);
    },
    end(t, s) {
      back(t, 0.25);
      const u = out(p(t, s, 0.8)),
        cy = 690,
        r = 262,
        size = r * 2 * mix(1.5, 1.62, ease(p(t, Q.allEnd - 0.6, 2.4)));
      ring(540, cy, 420, 112, t * 0.05 + (1 - u) * 0.8, { show: u + 0.2 });
      daisy(540 - size / 2, cy - size * 0.385, size, { circle: [540, cy, r] });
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
        font: "700 {}px 'Work Sans'",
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
    cover: ["22 CARDS, 3 ACTS", "Major Arcana", "Explained by Daisy", 1565],
    smile: 61.7,
  };
}

await daisyVideo({
  post: "daisy-major-arcana",
  color: true,
  data: { ART },
  film,
  sound(fx, Q) {
    fx.whoosh(0, 0.8, 0.3);
    fx.snap(Q.n22, 0.3);
    fx.chime(Q.meet, 0.035);
    fx.whoosh(Q.big - 0.2, 0.45, 0.3);
    fx.boom(Q.big, false);
    for (let i = 0; i < 22; i++) {
      fx.whoosh(Q[`k${i}`] - 0.14, 0.3, 0.18);
      fx.snap(Q[`w${i}`], 0.26);
    }
    fx.whoosh(Q.w0, 0.5, 0.3);
    for (const a of ["act1", "act2", "act3"]) {
      fx.whoosh(Q[a] - 0.25, 0.5, 0.32);
      fx.boom(Q[a], false);
    }
    fx.whoosh(Q.w12, 0.5, 0.28);
    fx.boom(Q.w16, false);
    for (const c of [Q.w1, Q.w17, Q.w19, Q.w21, Q.atlas]) fx.chime(c, 0.03);
    fx.whoosh(Q.zero - 0.1, 0.9, 0.34);
    fx.snap(Q.listen, 0.3);
    fx.boom(Q.three, false);
    fx.snap(Q.sit, 0.35);
    fx.whoosh(Q.draw - 0.2, 0.45, 0.3);
  },
});
