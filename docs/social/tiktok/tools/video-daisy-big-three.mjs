// "Your Big Three, Explained by Daisy" (evergreen): the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// The example chart is a real one from the app's engine: New York, noon, January 4, 2027 (sky.json).
// Usage: node docs/social/tiktok/tools/video-daisy-big-three.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q, SKY */
function film() {
  const CUT = [
    0,
    Q.daisy,
    Q.sun,
    Q.moon,
    Q.rising,
    Q.east0,
    Q.yes,
    Q.say,
    Q.serious,
    Q.horo,
    Q.see,
  ].map((x) => Math.max(0, x - E));
  const NAMES =
    "Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces".split(
      " ",
    );
  const BIG = (n) => (n === "sun" || n === "moon" ? 1 : 0.2);
  const pop = (t, at) => {
    const x = p(t, at, 0.32);
    return x && 1 + 0.35 * Math.sin(x * Math.PI) * (1 - x);
  };
  // The Ascendant at hour h, from the engine's ten-minute table.
  const ascAt = (h) => {
    const i = Math.min(143, Math.floor(h * 6)),
      a = SKY.ascByTen[i],
      d = ((SKY.ascByTen[i + 1] - a + 540) % 360) - 180;
    return (a + d * (h * 6 - i) + 360) % 360;
  };

  // The Rising disc: an arrow lifting off the horizon.
  function risingDisc(x, y, r, o = 1, glow = 0) {
    if (o <= 0) return;
    g.save();
    g.globalAlpha *= o;
    if (glow) {
      const h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6);
      h.addColorStop(0, `rgba(255,220,140,${0.7 * glow})`);
      h.addColorStop(1, "rgba(255,220,140,0)");
      g.fillStyle = h;
      g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    }
    const l = g.createLinearGradient(x, y - r, x, y + r);
    l.addColorStop(0, "#ffd9a0");
    l.addColorStop(0.62, "#e0703a");
    l.addColorStop(0.63, "#7a2f55");
    l.addColorStop(1, "#4b1d4a");
    g.fillStyle = l;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = PALE;
    g.lineWidth = Math.max(2, r * 0.06);
    g.stroke();
    g.restore();
    const w = r * 0.13,
      ink = "#1a0b2c";
    line([x - r * 0.62, y + r * 0.26], [x + r * 0.62, y + r * 0.26], w, ink, o);
    line([x, y + r * 0.26], [x, y - r * 0.56], w, ink, o);
    line([x - r * 0.3, y - r * 0.26], [x, y - r * 0.56], w, ink, o);
    line([x + r * 0.3, y - r * 0.26], [x, y - r * 0.56], w, ink, o);
  }
  // Sun, Moon and Rising side by side. on: how bright each one is.
  function trio(y, r, sizes, on = [1, 1, 1], gap = 230) {
    const put = [
      (x, k, o) => planet("sun", x, y, r * k, { o, glow: o > 0.9 ? 0.7 : 0 }),
      (x, k, o) => planet("moon", x, y, r * k, { o, glow: o > 0.9 ? 0.5 : 0 }),
      (x, k, o) => risingDisc(x, y, r * k, o, o > 0.9 ? 0.5 : 0),
    ];
    put.forEach((f, i) => sizes[i] && f(540 + (i - 1) * gap, sizes[i], on[i]));
  }
  function bigSun(x, y, r, t, o) {
    g.save();
    g.globalAlpha = o;
    const h = g.createRadialGradient(x, y, r * 0.7, x, y, r * 3);
    h.addColorStop(0, "rgba(255,205,110,.6)");
    h.addColorStop(1, "rgba(255,205,110,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 1080, 1920);
    g.translate(x, y);
    g.rotate(t * 0.12);
    for (let i = 0; i < 24; i++) {
      g.rotate(Math.PI / 12);
      const a = r * (i % 2 ? 1.42 : 1.72);
      g.fillStyle = i % 2 ? "#d98b1f" : GOLD;
      g.beginPath();
      g.moveTo(-r * 0.085, -r * 1.12);
      g.lineTo(0, -a);
      g.lineTo(r * 0.085, -r * 1.12);
      g.fill();
    }
    g.restore();
    planet("sun", x, y, r, { o });
  }
  // A coffee mug wearing the Sun sign.
  function mug(x, y, w, t) {
    const h = w * 0.98;
    g.save();
    g.translate(x, y);
    g.shadowColor = "rgba(8,3,16,.7)";
    g.shadowBlur = 60;
    g.strokeStyle = "#e9dcc4";
    g.lineWidth = w * 0.115;
    g.beginPath();
    g.ellipse(w * 0.5, h * 0.02, w * 0.25, h * 0.27, 0, -1.5, 1.5);
    g.stroke();
    const l = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    l.addColorStop(0, "#fffaf0");
    l.addColorStop(0.6, "#f3e8d3");
    l.addColorStop(1, "#c9b596");
    g.fillStyle = l;
    g.beginPath();
    g.moveTo(-w / 2, -h / 2);
    g.lineTo(-w / 2, h * 0.36);
    g.quadraticCurveTo(-w / 2, h / 2, -w * 0.34, h / 2);
    g.lineTo(w * 0.34, h / 2);
    g.quadraticCurveTo(w / 2, h / 2, w / 2, h * 0.36);
    g.lineTo(w / 2, -h / 2);
    g.fill();
    g.shadowBlur = 0;
    g.beginPath();
    g.ellipse(0, -h / 2, w / 2, w * 0.1, 0, 0, Math.PI * 2);
    g.fillStyle = "#fffaf0";
    g.fill();
    g.beginPath();
    g.ellipse(0, -h / 2 + w * 0.01, w * 0.44, w * 0.075, 0, 0, Math.PI * 2);
    g.fillStyle = "#4a2a1c";
    g.fill();
    g.fillStyle = "#5b2a86";
    g.font = `${w * 0.5}px Sym`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("\u2651\uFE0E", -w * 0.02, h * 0.02);
    g.lineCap = "round";
    g.lineWidth = w * 0.035;
    for (let i = -1; i < 2; i++) {
      g.strokeStyle = `rgba(255,250,240,${0.3 + 0.12 * Math.sin(t * 3 + i)})`;
      g.beginPath();
      for (let k = 0; k <= 20; k++)
        g.lineTo(
          i * w * 0.2 + Math.sin(k * 0.45 + t * 3 + i) * w * 0.035,
          -h * 0.66 - k * w * 0.018,
        );
      g.stroke();
    }
    g.restore();
  }
  // The wheel with the Ascendant on the left, where the east is on a chart.
  function eastWheel(h, { cy = 800, R = 440, dim, horizon = 1, lit } = {}) {
    const asc = ascAt(h),
      top = asc + 270;
    wheel(at(h), 540, cy, R, top, {
      dim,
      lit: lit ?? { [Math.floor(asc / 30)]: 1 },
    });
    if (horizon) {
      g.save();
      g.globalAlpha = 0.5 * horizon;
      g.fillStyle = "#0a0514";
      g.beginPath();
      g.arc(540, cy, R * 1.02, 0, Math.PI);
      g.fill();
      g.restore();
    }
    line(
      [540 - R * 1.02, cy],
      [540 + R * 1.02, cy],
      5,
      PALE,
      0.35 + horizon / 2,
    );
    return asc;
  }
  function east(cy, R, o = 1) {
    const x = 540 - R * 0.92;
    g.save();
    const h = g.createRadialGradient(x, cy, 10, x, cy, 190);
    h.addColorStop(0, `rgba(255,190,100,${0.75 * o})`);
    h.addColorStop(1, "rgba(255,190,100,0)");
    g.fillStyle = h;
    g.fillRect(0, cy - 200, 400, 400);
    g.restore();
    risingDisc(x + 118, cy, 50, o);
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      if (t < 1.98) {
        text("You\u2019re not", 540, 1310, 130);
        text("one sign.", 540, 1470, 190, { fill: GOLD });
      } else {
        text("You\u2019re at least", 540, 1310, 130, inn(t, 1.96, 0.1));
        text("three.", 540, 1470, 190, {
          ...inn(t, Q.three - 0.05, 0.1),
          fill: GOLD,
        });
        trio(
          1600,
          62,
          [0, 0.12, 0.24].map((d) => pop(t, Q.three + d)),
        );
      }
    } else if (k === 1) {
      back(t);
      close(t, 0);
      ital("I\u2019m Daisy.", 540, 1300 + lift(t, s), 110, {
        ...inn(t, s, 0.15),
        fill: GOLD,
      });
      text(
        "Your Big Three",
        540,
        1450 + lift(t, Q.big - 0.2),
        150,
        inn(t, Q.big - 0.2, 0.2),
      );
      trio(1600, 62, [1, 1, 1]);
    } else if (k === 2) {
      back(t, 0.55);
      const m = t >= Q.mug0 - E ? out(p(t, Q.mug0 - E, 0.45)) : 0;
      bigSun(540, 640 - 40 * m, 215 * mix(0.8, 1, out(p(t, s, 0.5))), t, 1);
      if (m) mug(520, 1010 + 900 * (1 - m), 520, t);
      if (!m) {
        text("Your Sun", 540, 1300, 170, inn(t, s, 0.12));
        ital("is who you are.", 540, 1450 + lift(t, Q.who), 120, {
          ...inn(t, Q.who, 0.2),
          fill: "#ffd98a",
        });
      } else
        ital(
          "It\u2019s the one on the mug.",
          540,
          1480,
          118,
          inn(t, Q.mug0, 0.2),
        );
    } else if (k === 3) {
      back(t);
      const n = ease(p(t, Q.thats - 0.1, 0.6));
      g.fillStyle = `rgba(4,2,12,${0.45 * n})`;
      g.fillRect(0, 0, 1080, 1920);
      planet("moon", 540, 340 - 40 * n, 185 * mix(0.85, 1, out(p(t, s, 0.5))), {
        glow: 0.55 + 0.15 * Math.sin(t * 2),
      });
      wide(t, s);
      if (t < Q.thats - E) {
        text("Your Moon", 540, 690, 150, inn(t, s, 0.12));
        ital("is what you need.", 540, 820 + lift(t, Q.what), 115, {
          ...inn(t, Q.what, 0.2),
          fill: GOLD,
        });
      } else {
        ital("That\u2019s you, at", 540, 650, 110, inn(t, Q.thats, 0.15));
        text("2:00 AM", 540, 815 + lift(t, Q.two), 175, {
          ...inn(t, Q.two - 0.05, 0.15),
          fill: GOLD,
        });
      }
    } else if (k === 4) {
      back(t);
      close(t, s, { warm: 1 });
      text("Your Rising", 540, 1310, 165, inn(t, s, 0.12));
      ital("is what people meet first.", 540, 1440 + lift(t, Q.meet), 98, {
        ...inn(t, Q.meet, 0.2),
        fill: GOLD,
      });
      risingDisc(540, 1565, 66 * pop(t, s + 0.15), 1, 0.5);
    } else if (k === 5) {
      // an hour of sky up to the birth minute, then the rest of the day
      const run = p(t, Q.changes, 2.0),
        h = run
          ? mix(12, 24, run * run * (3 - 2 * run))
          : mix(10.6, 12, ease(p(t, s, Q.born - s))),
        fl = p(t, Q.born, 0.1) * (1 - p(t, Q.born + 0.1, 0.7));
      back(t, 0.15);
      const asc = eastWheel(h, { dim: () => 0.5 });
      east(800, 440, 0.75 + 0.25 * fl);
      if (fl) {
        g.fillStyle = `rgba(255,226,160,${0.22 * fl})`;
        g.fillRect(0, 0, 1080, 1920);
      }
      text(clock(h), 540, 230, 104);
      label("EAST", 256, 895, 32);
      if (t < Q.changes - E) {
        text(
          "The sign rising in the east",
          540,
          1400,
          96,
          inn(t, s + 0.1, 0.2),
        );
        ital(
          "the minute you were born",
          540,
          1530 + lift(t, Q.born - 0.2),
          100,
          {
            ...inn(t, Q.born - 0.2, 0.2),
            fill: GOLD,
          },
        );
      } else {
        text(`${NAMES[Math.floor(asc / 30)]} Rising`, 540, 1400, 130);
        ital("A new sign about every two hours", 540, 1530, 86, {
          ...inn(t, Q.changes, 0.2),
          fill: GOLD,
        });
      }
    } else if (k === 6) {
      back(t);
      close(t, s);
      if (t < Q.call - E) text("So, yes.", 540, 1400, 190, inn(t, s, 0.1));
      else {
        text("Call your", 540, 1310, 140, inn(t, Q.call - E, 0.1));
        text("mother.", 540, 1470, 190, {
          ...inn(t, Q.mother - 0.05, 0.1),
          fill: GOLD,
        });
      }
    } else if (k === 7) {
      back(t, 0.15);
      const lons = at(12),
        on = [Q.cap, Q.sag, Q.aries].map((x) => p(t, x - 0.05, 0.25)),
        top = SKY.asc + 270,
        lit = {};
      lit[Math.floor(lons[N.indexOf("sun")] / 30)] = on[0];
      lit[Math.floor(lons[N.indexOf("moon")] / 30)] = on[1];
      lit[Math.floor(SKY.asc / 30)] = on[2];
      const cy = 640,
        R = 430;
      eastWheel(12, { cy, R, horizon: 0, dim: BIG, lit });
      const sp = spread(lons, 14);
      ["sun", "moon"].forEach((n, i) => {
        if (on[i])
          planet(n, ...pt(sp[N.indexOf(n)], top, 540, cy, R * 0.68), R * 0.1, {
            glow: on[i],
          });
      });
      if (on[2]) east(cy, R, on[2]);
      const rows = ["Capricorn Sun", "Sagittarius Moon", "Aries Rising"];
      rows.forEach((w, i) => {
        const y = 1230 + i * 140,
          o = on[i],
          x = 190 - 40 * (1 - out(o));
        if (i === 0) planet("sun", x, y - 32, 50, { o });
        if (i === 1) planet("moon", x, y - 32, 50, { o });
        if (i === 2) risingDisc(x, y - 32, 50, o);
        text(w, x + 85, y, 104, { o, align: "left", max: 720 });
      });
    } else if (k === 8) {
      back(t);
      wide(t, s);
      const rows = [
        ["Serious job.", Q.serious, 0],
        ["Packed suitcase.", Q.packed, 1],
        ["Already out the door.", Q.already, 2],
      ];
      rows.forEach(([w, a, i]) => {
        const y = 330 + i * 175,
          o = p(t, a - 0.06, 0.12),
          z = pop(t, a - 0.06);
        if (i === 0) planet("sun", 135, y - 34, 56 * z, { o });
        if (i === 1) planet("moon", 135, y - 34, 56 * z, { o });
        if (i === 2) risingDisc(135, y - 34, 56 * z, o);
        text(w, 225, y, 118, {
          o,
          align: "left",
          max: 800,
          fill: i === 2 ? GOLD : IVORY,
        });
      });
    } else if (k === 9) {
      back(t);
      close(t, s);
      if (t < Q.only - E) {
        text("If your horoscope", 540, 1320, 122, inn(t, s, 0.12));
        ital("never sounds like you\u2026", 540, 1460 + lift(t, Q.never), 116, {
          ...inn(t, Q.never, 0.2),
          fill: GOLD,
        });
      } else {
        text(
          "you\u2019ve only been reading",
          540,
          1300,
          96,
          inn(t, Q.only, 0.12),
        );
        text("a third of it.", 540, 1440 + lift(t, Q.third - 0.1), 160, {
          ...inn(t, Q.third - 0.1, 0.12),
          fill: GOLD,
        });
        const d = mix(1, 0.2, p(t, Q.third, 0.2));
        trio(1575, 66, [1, 1, 1], [1, d, d]);
      }
    } else
      ending(t, s, {
        says: "Find all three.",
        tag: "SUN \u00B7 MOON \u00B7 RISING",
        dim: (n) => (n === "sun" || n === "moon" ? 1 : 0.3),
        extra: (cx, cy, R, u) => risingDisc(cx - R * 0.69, cy, R * 0.075, u),
      });
    if ([5, 7].includes(k)) label("CELESTIAL ATLAS", 540, 120, 26, { o: 0.85 });
  }
  return {
    CUT,
    scene,
    cover: [
      "SUN \u00B7 MOON \u00B7 RISING",
      "Your Big Three",
      "Explained by Daisy",
      1580,
    ],
    smile: 39.2,
  };
}

await daisyVideo({
  post: "daisy-big-three",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    [0, 0.12, 0.24].forEach((d) => fx.snap(Q.three + d, 0.3));
    for (const c of [Q.sun, Q.moon, Q.east0, Q.say, Q.see])
      fx.whoosh(c - 0.2, 0.45, 0.3);
    fx.snap(Q.mug0 + 0.3, 0.45);
    fx.chime(Q.two, 0.04);
    fx.chime(Q.born, 0.05);
    fx.whoosh(Q.changes, 1.6, 0.22);
    for (const c of [Q.cap, Q.sag, Q.aries]) fx.chime(c, 0.035);
    for (const c of [Q.serious, Q.packed, Q.already]) fx.snap(c, 0.35);
    fx.boom(Q.third, false);
    fx.chime(Q.atlas, 0.035);
  },
});
