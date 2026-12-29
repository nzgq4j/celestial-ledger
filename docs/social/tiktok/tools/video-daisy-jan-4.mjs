// Daisy's daily chart brief for January 4, 2027: the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// Usage: node docs/social/tiktok/tools/video-daisy-jan-4.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q, SKY */
function film() {
  const TRINE = event("moon 120 saturn").t,
    SQUARE = event("moon 90 mars").t,
    RED = "#ff6b57";
  const CUT = [
    0,
    Q.moons,
    Q.nobody,
    Q.but,
    Q.focus,
    Q.then,
    Q.someone,
    Q.after - 0.1,
    Q.sky,
    Q.nine,
    Q.work,
    Q.see,
  ].map((x) => Math.max(0, x - E));

  function saturn(x, y, r, t) {
    const ring = (from, to) => {
      for (const [k, w, c] of [
        [2.25, 0.1, "#8b6d2e"],
        [2.0, 0.22, "#e6cf94"],
        [1.66, 0.2, "#b89a57"],
        [1.42, 0.08, "#7d6435"],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = r * w;
        g.beginPath();
        g.ellipse(0, 0, r * k, r * k * 0.27, 0, from, to);
        g.stroke();
      }
    };
    const h = g.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6);
    h.addColorStop(0, "rgba(255,220,140,.32)");
    h.addColorStop(1, "rgba(255,220,140,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 1080, 1920);
    g.save();
    g.translate(x, y);
    g.rotate(-0.22 + Math.sin(t * 0.7) * 0.015);
    ring(Math.PI, Math.PI * 2);
    g.save();
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.clip();
    ["#c9ae6c", "#ead9a4", "#b8954f", "#dcc484", "#a98544", "#cfb473"].forEach(
      (c, i) => {
        g.fillStyle = c;
        g.fillRect(-r, -r + (i * r) / 3, r * 2, r / 3 + 1);
      },
    );
    const l = g.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r);
    l.addColorStop(0, "rgba(11,6,20,0)");
    l.addColorStop(1, "rgba(11,6,20,.78)");
    g.fillStyle = l;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    ring(0, Math.PI);
    g.restore();
  }
  // The waning Moon, lit on its left edge, with the engine's lit share.
  function crescent(x, y, r, o = 1) {
    if (o <= 0) return;
    g.save();
    g.globalAlpha = o;
    g.translate(x, y);
    const h = g.createRadialGradient(-r * 0.5, 0, r * 0.6, -r * 0.3, 0, r * 2);
    h.addColorStop(0, "rgba(240,232,255,.34)");
    h.addColorStop(1, "rgba(240,232,255,0)");
    g.fillStyle = h;
    g.fillRect(-r * 3, -r * 3, r * 6, r * 6);
    g.fillStyle = "#251540";
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,243,214,.28)";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = IVORY;
    g.shadowColor = PALE;
    g.shadowBlur = 40;
    g.beginPath();
    g.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5);
    g.ellipse(
      0,
      0,
      r * (1 - (2 * SKY.lit) / 100),
      r,
      0,
      Math.PI * 1.5,
      Math.PI / 2,
      true,
    );
    g.fill();
    g.restore();
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      intro(t, "MONDAY", "January 4");
    } else if (k === 1) {
      // the Moon has been in Sagittarius all night
      const h = mix(0, 8, ease(p(t, s, 2.1)));
      back(t, 0.55);
      zoomed(h, 1500, 252, {
        lit: { 8: 0.4 + 0.6 * p(t, Q.sag, 0.3) },
        bodies: [["moon", 420, 118, 1]],
      });
      text("The Moon\u2019s in", 540, 1330, 124, inn(t, s, 0.12));
      text("Sagittarius", 540, 1480 + lift(t, Q.sag), 175, {
        ...inn(t, Q.sag, 0.2),
        fill: "#ffd98a",
      });
    } else if (k === 2) {
      back(t);
      close(t, s);
      text("Nobody", 540, 1330, 190, inn(t, s, 0.12));
      ital(
        "wants to be at their desk.",
        540,
        1455 + lift(t, Q.nobody + 0.75),
        92,
        {
          ...inn(t, Q.nobody + 0.75, 0.2),
          fill: GOLD,
        },
      );
    } else if (k === 3) {
      const h = mix(0, TRINE, ease(p(t, s, Q.trines - s)));
      back(t);
      aspect(t, s, h, "saturn", "moon", 120, out(p(t, Q.trines, 0.6)));
      stamp(h, 230);
      text("Moon trines", 540, 1430 + lift(t, Q.trines), 124, inn(t, Q.trines));
      text("Saturn", 540, 1565 + lift(t, Q.saturn), 160, {
        ...inn(t, Q.saturn),
        fill: GOLD,
      });
    } else if (k === 4) {
      back(t);
      // loose circles tighten around Saturn, then hold still
      const f = out(p(t, s, 0.75)),
        up = ease(p(t, Q.hard - 0.2, 0.4)),
        y = mix(470, 380, up),
        r = mix(150, 105, up);
      for (let i = 0; i < 5; i++)
        arc(
          540 + (1 - f) * Math.sin(i * 2.4 + t * 6) * 170,
          y + (1 - f) * Math.cos(i * 1.7 + t * 5) * 110,
          r * (2.55 + i * 0.28) * mix(1.5, 1, f),
          i ? 2 : 4,
          GOLD,
          (0.55 - i * 0.1) * (1 - 0.4 * up),
        );
      saturn(540, y, r, t);
      wide(t, s);
      if (t < Q.hard - E)
        text(
          "That\u2019s focus.",
          540,
          760,
          165,
          inn(t, Q.focus2 - 0.15, 0.15),
        );
      else {
        ital("Do the hard thing", 540, 690, 118, inn(t, Q.hard - 0.05, 0.15));
        text("first.", 540, 850 + lift(t, Q.first - 0.05), 190, {
          ...inn(t, Q.first - 0.05, 0.15),
          fill: GOLD,
        });
      }
    } else if (k === 5) {
      const h = mix(TRINE, SQUARE, ease(p(t, s, Q.squares - s)));
      back(t);
      aspect(t, s, h, "moon", "mars", 90, out(p(t, Q.squares, 0.5)), RED);
      stamp(h, 230);
      text(
        "Moon squares",
        540,
        1430 + lift(t, Q.squares),
        124,
        inn(t, Q.squares),
      );
      text("Mars", 540, 1565 + lift(t, Q.mars), 160, {
        ...inn(t, Q.mars, 0.15),
        fill: RED,
      });
      ital("in Virgo", 540, 1670 + lift(t, Q.virgo), 92, inn(t, Q.virgo, 0.2));
    } else if (k === 6) {
      back(t);
      close(t, s);
      if (t < Q.do - E) {
        ital("Someone will correct", 540, 1275, 100, inn(t, s, 0.12));
        // a misspelling, corrected in red as she says the word
        const x = 175;
        text("your speling", x, 1490, 150, {
          ...inn(t, Q.spelling - 0.45, 0.12),
          align: "left",
          max: 2000,
        });
        g.font = "700 150px Cor";
        const l = x + g.measureText("your spel").width,
          a = x + g.measureText("your ").width,
          b = x + g.measureText("your speling").width,
          u = p(t, Q.spelling + 0.1, 0.25),
          v = p(t, Q.spelling + 0.32, 0.15);
        line([a, 1534], [mix(a, b, u), 1524], 8, RED, u ? 1 : 0);
        line([l - 24, 1520], [l, 1486], 7, RED, v);
        line([l + 24, 1520], [l, 1486], 7, RED, v);
        ital("l", l, 1395, 105, { o: v, fill: RED });
      } else {
        const w = (s1, x, at1, more) =>
          text(s1, x, 1330 - 14 * (1 - p(t, at1, 0.12)), 190, {
            ...inn(t, at1 - 0.04, 0.08),
            ...more,
          });
        w("Do", 370, Q.do);
        w("not", 640, Q.not, { fill: RED });
        text(
          "reply all.",
          540,
          1500 + lift(t, Q.reply),
          190,
          inn(t, Q.reply, 0.12),
        );
      }
    } else if (k === 7) {
      back(t);
      close(t, s);
      ital("And after that?", 540, 1400, 140, inn(t, Q.after - 0.05, 0.2));
    } else if (k === 8) {
      // every remaining hour of the day passes, and nothing meets
      const u = ease(p(t, s + 0.3, Q.until + 0.5 - s)),
        h = mix(SQUARE, 24, u),
        q = p(t, Q.quiet - 0.1, 0.9);
      back(t);
      g.fillStyle = `rgba(6,3,14,${0.45 * q})`;
      g.fillRect(0, 0, 1080, 1920);
      wheel(at(h), 540, 800, 450, 205, {
        dim: (n) => (n === "moon" ? 1 : mix(1, 0.38, q)),
      });
      stamp(h, 230);
      if (t < Q.notone - E) {
        text("The sky", 540, 1430, 130, inn(t, s, 0.12));
        ital("goes quiet.", 540, 1570 + lift(t, Q.quiet - 0.2), 150, {
          ...inn(t, Q.quiet - 0.2, 0.35),
          fill: GOLD,
        });
      } else {
        text(
          "Not one exact angle",
          540,
          1430,
          112,
          inn(t, Q.notone - 0.05, 0.15),
        );
        ital("until midnight.", 540, 1570 + lift(t, Q.until), 140, {
          ...inn(t, Q.until, 0.2),
          fill: GOLD,
        });
      }
    } else if (k === 9) {
      back(t);
      const go = ease(p(t, Q.letgo, 1.1));
      crescent(
        540,
        440 - 170 * go,
        235 - 60 * go,
        out(p(t, s, 0.35)) * (1 - 0.75 * go),
      );
      wide(t, s);
      if (t < Q.finish - E) {
        text(`${SKY.lit}%`, 590, 500, 190, inn(t, s, 0.15));
        ital("of the Moon is left", 540, 790 + lift(t, Q.nine + 0.55), 105, {
          ...inn(t, Q.nine + 0.55, 0.2),
          fill: GOLD,
        });
      } else {
        text("Finish one small thing", 540, 760, 112, {
          ...inn(t, Q.finish - 0.05, 0.15),
          o: p(t, Q.finish - 0.05, 0.15) * (1 - 0.65 * go),
        });
        ital("and let it go.", 540, 890 - 14 * go, 130, {
          ...inn(t, Q.letgo, 0.25),
          fill: GOLD,
        });
      }
    } else if (k === 10) {
      const f = p(t, Q.keep - E, 0.3),
        X = (h) => 110 + (860 * h) / 24,
        now = f
          ? mix(SQUARE, 24, ease(p(t, Q.keep, 0.9)))
          : mix(0, SQUARE, ease(p(t, s, 0.9)));
      back(t, f);
      close(t, s, { warm: f > 0.5 ? 1 : 0 });
      text(
        f ? "Keep" : "Work",
        540,
        1320,
        175,
        inn(t, f ? Q.keep - E : s, 0.12),
      );
      ital(
        f ? "the evening." : "the morning.",
        540,
        1450 + lift(t, f ? Q.evening - 0.15 : Q.morning - 0.1),
        125,
        {
          ...inn(t, f ? Q.evening - 0.15 : Q.morning - 0.1, 0.15),
          fill: f ? "#ffd98a" : GOLD,
        },
      );
      line([X(0), 1555], [X(24), 1555], 6, "#6f5a8f");
      line([X(0), 1555], [X(Math.min(now, SQUARE)), 1555], 12, "#a970ff");
      if (now > SQUARE) line([X(SQUARE), 1555], [X(now), 1555], 12, "#ffb347");
      for (const x of [TRINE, SQUARE]) {
        const on = now >= x - 0.01;
        g.fillStyle = on ? PALE : "#6f5a8f";
        g.beginPath();
        g.arc(X(x), 1555, 15, 0, Math.PI * 2);
        g.fill();
        text(clock(x).slice(0, -3), X(x), 1614, 34, {
          font: "700 {}px 'Work Sans'",
          fill: on ? IVORY : "#a595c0",
        });
      }
    } else ending(t, s);
    if ([1, 3, 5, 8].includes(k))
      label("CELESTIAL ATLAS", 540, 120, 26, { o: 0.85 });
  }
  return { CUT, scene, cover: ["MONDAY, JANUARY 4"], smile: 41.6 };
}

await daisyVideo({
  post: "daisy-jan-4",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    for (const c of [Q.moons, Q.but, Q.then, Q.sky, Q.see])
      fx.whoosh(c - 0.2, 0.45, 0.3);
    fx.chime(Q.saturn, 0.04);
    fx.boom(Q.mars, false);
    fx.whoosh(Q.spelling + 0.05, 0.25, 0.3);
    fx.snap(Q.not, 0.4);
    fx.chime(Q.quiet, 0.03);
    fx.chime(Q.letgo + 0.2, 0.04);
    fx.chime(Q.atlas, 0.035);
  },
});
