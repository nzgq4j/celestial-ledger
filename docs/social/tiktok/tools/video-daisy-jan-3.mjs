// Daisy's daily chart brief for January 3, 2027: the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// Usage: node docs/social/tiktok/tools/video-daisy-jan-3.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q, SKY */
function film() {
  const MEET = event("moon 0 venus"),
    SQUARE = event("venus 90 jupiter"),
    ENTER = event("moon enters Sagittarius");
  // ---- the film
  const CUT = [
    0,
    Q.morning,
    Q.feel,
    Q.at1255,
    Q.bigger,
    Q.cut,
    Q.exhale + 0.35,
    Q.breathe,
    Q.merc,
    Q.deep,
    Q.see,
  ].map((x) => Math.max(0, x - E));
  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k],
      e = CUT[k + 1];
    if (k === 0) {
      intro(t, "SUNDAY", "January 3");
    } else if (k === 1) {
      const u = ease(p(t, s, Q.scorpio - s)),
        h = mix(0, MEET.t, u),
        hit = p(t, Q.scorpio - 0.1, 0.3);
      back(t);
      const lit = { 7: 0.35 + 0.65 * hit };
      zoomed(h, 1500, 236, {
        lit,
        mark: { body: "venus", k: hit },
        bodies: [
          ["venus", 320, 74, hit],
          ["moon", 510, 88, hit],
        ],
      });
      stamp(h, 250);
      if (t < Q.meets - 0.5)
        ital("This morning\u2026", 540, 1330, 120, inn(t, s, 0.15));
      text("Moon meets Venus", 540, 1330 + lift(t, Q.meets - 0.45), 128, {
        ...inn(t, Q.meets - 0.45),
      });
      ital("in Scorpio", 540, 1455 + lift(t, Q.scorpio), 110, {
        ...inn(t, Q.scorpio),
        fill: GOLD,
      });
    } else if (k === 2) {
      back(t);
      close(t, s);
      if (t < Q.tell - E) {
        ital("You\u2019ll feel", 540, 1310, 110, { ...inn(t, s, 0.12) });
        text("everything.", 540, 1470 + lift(t, Q.everything), 200, {
          ...inn(t, Q.everything, 0.2),
          fill: GOLD,
        });
      } else {
        ital("You\u2019ll tell", 540, 1310, 110, { ...inn(t, Q.tell, 0.12) });
        text("no one.", 540, 1450, 120, { ...inn(t, Q.tell + 0.45, 0.2) });
      }
    } else if (k === 3) {
      back(t);
      const h = mix(MEET.t, SQUARE.t, ease(p(t, s, Q.squares - s))),
        lons = at(h),
        q = out(p(t, Q.squares, 0.7)),
        cx = 540,
        cy = 800,
        R = 450 * mix(1.08, 1, out(p(t, s, 0.6))),
        top = 191,
        v = lons[3],
        j = lons[5];
      wheel(lons, cx, cy, R, top, {
        dim: (n) =>
          n === "venus" || n === "jupiter"
            ? 1
            : mix(1, 0.22, p(t, Q.squares, 0.4)),
        lit: { 7: q, 4: q },
      });
      if (q) {
        const c = [cx, cy];
        g.save();
        g.globalAlpha = 0.2 * q;
        g.fillStyle = GOLD;
        g.beginPath();
        g.moveTo(...c);
        g.arc(cx, cy, R * 0.6, ang(v, top), ang(j, top));
        g.closePath();
        g.fill();
        g.restore();
        for (const x of [v, j]) {
          const f = pt(x, top, cx, cy, R * 0.6 * q);
          line(c, f, 9, GOLD);
        }
        const a = pt(v, top, cx, cy, 62),
          b = pt(j, top, cx, cy, 62);
        g.strokeStyle = PALE;
        g.lineWidth = 5;
        g.globalAlpha = q;
        g.beginPath();
        g.moveTo(...a);
        g.lineTo(a[0] + b[0] - cx, a[1] + b[1] - cy);
        g.lineTo(...b);
        g.stroke();
        g.globalAlpha = 1;
        text("90\u00B0", cx, cy - 135, 92, { o: p(t, Q.squares + 0.4, 0.25) });
        const sp = spread(lons, 14);
        planet(
          "venus",
          ...pt(sp[3], top, cx, cy, R * 0.68),
          R * 0.1 * mix(0.7, 1, q),
          { glow: q },
        );
        planet(
          "jupiter",
          ...pt(sp[5], top, cx, cy, R * 0.68),
          R * 0.1 * mix(0.7, 1, q),
          { glow: q },
        );
      }
      stamp(h, 230);
      text(
        "Venus squares",
        540,
        1430 + lift(t, Q.squares),
        124,
        inn(t, Q.squares),
      );
      text("Jupiter", 540, 1560 + lift(t, Q.jupiter), 150, {
        ...inn(t, Q.jupiter),
        fill: GOLD,
      });
    } else if (k === 4) {
      back(t);
      const r = mix(130, 350, ease(p(t, s, e - s - 0.3)));
      jupiter(540, 470, r, t);
      wide(t, s);
      const w =
        t < Q.crush - E
          ? ["bigger", Q.big2, 150]
          : t < Q.cart - E
            ? ["The crush.", Q.crush, 170]
            : t < Q.para - E
              ? ["The cart.", Q.cart, 215]
              : ["The paragraph.", Q.para, 260];
      if (w[0] === "bigger") {
        text("Everything", 540, 420, 130, inn(t, s, 0.12));
        text("gets bigger.", 540, 560 + lift(t, w[1]), 150, {
          ...inn(t, w[1] - 0.3, 0.2),
          fill: GOLD,
        });
      } else {
        const z = 1 + 0.12 * p(t, w[1], 1.6);
        text(w[0], 540, 520, w[2] * z, {
          ...inn(t, w[1] - E, 0.1),
          max: 1000,
          fill: IVORY,
        });
        if (t > Q.para + 0.6)
          ital("you\u2019re about to send", 540, 650, 92, {
            ...inn(t, Q.para + 0.6, 0.2),
            fill: GOLD,
          });
      }
    } else if (k === 5) {
      back(t);
      close(t, s);
      const c = out(p(t, Q.half, 0.28)),
        X = 28 * c;
      for (const d of [-1, 1]) {
        g.save();
        g.translate(d * X * 0.6, d * X * 0.9);
        g.beginPath();
        if (d < 0) {
          g.moveTo(0, 1100);
          g.lineTo(1080, 1100);
          g.lineTo(1080, 1360);
          g.lineTo(0, 1460);
        } else {
          g.moveTo(0, 1460);
          g.lineTo(1080, 1360);
          g.lineTo(1080, 1800);
          g.lineTo(0, 1800);
        }
        g.closePath();
        g.clip();
        text("Cut it in half.", 540, 1465, 185, {
          ...inn(t, s, 0.1),
          max: 860,
        });
        g.restore();
      }
      if (c) {
        const f = 1 - p(t, Q.half + 0.1, 0.45);
        line([-20, 1462], [1100 * c, 1462 - 103 * c], 8, PALE, f);
      }
    } else if (k === 6) {
      const u = ease(p(t, s + 0.1, Q.sag + 0.35 - s)),
        h = mix(SQUARE.t, ENTER.t + 1.2, u),
        over = p(h, ENTER.t - 0.15, 1.1);
      back(t, over);
      zoomed(h, 1500, 240, {
        mark: { lon: 240, k: 1 },
        lit: { 7: 0.5 * (1 - over), 8: over },
        bodies: [["moon", 410, 110, 0.25 + 0.75 * over]],
      });
      stamp(Math.min(h, ENTER.t), 250);
      text(
        "Moon enters",
        540,
        1330 + lift(t, Q.then + 0.9),
        124,
        inn(t, Q.then + 0.9),
      );
      text("Sagittarius", 540, 1470 + lift(t, Q.sag), 170, {
        ...inn(t, Q.sag),
        fill: "#ffd98a",
      });
    } else if (k === 7) {
      back(t, 1);
      close(t, s, { warm: 1 });
      ital("And you can", 540, 1310, 110, inn(t, s, 0.12));
      text("breathe again.", 540, 1460 + lift(t, Q.breathe + 0.4), 165, {
        ...inn(t, Q.breathe + 0.4, 0.25),
        fill: "#ffd98a",
      });
    } else if (k === 8) {
      back(t, 0.35);
      const a = 1 - p(t, Q.plan - 0.1, 0.25);
      if (a > 0) {
        g.save();
        g.globalAlpha = a;
        const lons = at(12),
          top = 283.7,
          R = 1500,
          cy = 1650;
        band(540, cy, R, top, {
          inner: 1 - 150 / R,
          lit: { 9: p(t, Q.capricorn, 0.3) },
        });
        g.globalAlpha = a;
        // discs sit side by side; the fine lines point to their exact degrees
        for (const [n, i, dx] of [
          ["sun", 0, 1],
          ["mercury", 2, -1],
        ]) {
          const o = out(p(t, n === "sun" ? Q.merc + 0.7 : s, 0.35)),
            x = 540 + dx * 100;
          line(
            pt(lons[i], top, 540, cy, R - 158),
            [x, 400],
            4,
            PALE,
            0.85 * o * a,
          );
          planet(n, x, 470, n === "sun" ? 92 : 78, { o: o * a, glow: 0.6 });
        }
        g.restore();
      }
      wide(t, s, 0.35);
      label("MERCURY + SUN IN CAPRICORN", 540, 660, 34, {
        o: a * p(t, Q.capricorn - 0.7, 0.3),
      });
      if (t > Q.plan) {
        text(
          "One plan.",
          540,
          420 + lift(t, Q.oneplan - 0.1),
          200,
          inn(t, Q.oneplan - 0.1),
        );
        const w = p(t, Q.write + 0.1, 0.75);
        g.save();
        g.beginPath();
        g.rect(0, 470, 180 + 740 * w, 220);
        g.clip();
        ital("Write it down.", 540, 590, 130, { fill: GOLD });
        line([190, 640], [890, 640], 5, GOLD);
        g.restore();
        if (w > 0 && w < 1) {
          g.fillStyle = PALE;
          g.beginPath();
          g.arc(180 + 740 * w, 600 + Math.sin(t * 40) * 14, 9, 0, TAU);
          g.fill();
        }
      }
    } else if (k === 9) {
      const f = p(t, Q.out - E, 0.35);
      back(t, f);
      close(t, s, { warm: f > 0.5 ? 1 : 0 });
      const X = (h) => 110 + (860 * h) / 24,
        now = f
          ? mix(ENTER.t, 24, ease(p(t, Q.out, 1.2)))
          : mix(0, ENTER.t, ease(p(t, s, Q.four + 0.2 - s)));
      if (!f) {
        text("Go deep", 540, 1330, 180, inn(t, s, 0.12));
        ital("before four.", 540, 1450 + lift(t, Q.four - 0.3), 110, {
          ...inn(t, Q.four - 0.3, 0.2),
          fill: GOLD,
        });
      } else {
        text("Get out", 540, 1330, 180, { fill: "#ffd98a", o: f });
        ital("after.", 540, 1450 + lift(t, Q.after), 110, inn(t, Q.after, 0.2));
      }
      line([X(0), 1555], [X(24), 1555], 6, "#6f5a8f");
      line([X(0), 1555], [X(Math.min(now, ENTER.t)), 1555], 12, "#a970ff");
      if (now > ENTER.t)
        line([X(ENTER.t), 1555], [X(now), 1555], 12, "#ffb347");
      for (const x of [MEET, SQUARE, ENTER]) {
        const on = now >= x.t - 0.01;
        g.fillStyle = on ? PALE : "#6f5a8f";
        g.beginPath();
        g.arc(X(x.t), 1555, 15, 0, TAU);
        g.fill();
        text(clock(x.t).slice(0, -3), X(x.t), 1614, 34, {
          font: "700 {}px 'Work Sans'",
          fill: on ? IVORY : "#a595c0",
        });
      }
    } else ending(t, s);
    if ([1, 3, 4, 6, 8].includes(k))
      label("CELESTIAL ATLAS", 540, 120, 26, { o: 0.85 });
  }
  function jupiter(x, y, r, t) {
    const h = g.createRadialGradient(x, y, r * 0.9, x, y, r * 1.5);
    h.addColorStop(0, "rgba(255,190,110,.4)");
    h.addColorStop(1, "rgba(255,190,110,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 1080, 1920);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.clip();
    g.translate(x, y);
    g.rotate(-0.12);
    const B = [
      "#7a3b22",
      "#a65e33",
      "#5e2a1c",
      "#b87646",
      "#8a4527",
      "#c48a5a",
      "#6b3020",
      "#a65e33",
      "#7a3b22",
    ];
    B.forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      const y0 = (-1 + (i * 2) / 9) * r;
      g.moveTo(-r * 1.1, r * 1.2);
      for (let q = -11; q <= 11; q++)
        g.lineTo(
          (q / 10) * r,
          y0 + Math.sin(q * 0.9 + i * 2 + t * 0.8) * r * 0.018,
        );
      g.lineTo(r * 1.1, r * 1.2);
      g.fill();
    });
    g.fillStyle = "#8e2f22";
    g.beginPath();
    g.ellipse(r * (0.45 - t * 0.01), r * 0.4, r * 0.2, r * 0.11, 0, 0, TAU);
    g.fill();
    const l = g.createRadialGradient(
      -r * 0.4,
      -r * 0.4,
      r * 0.2,
      0,
      0,
      r * 1.05,
    );
    l.addColorStop(0, "rgba(11,6,20,.12)");
    l.addColorStop(1, "rgba(11,6,20,.82)");
    g.fillStyle = l;
    g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    g.restore();
    arc(x, y, r, 4, GOLD);
  }
  return { CUT, scene, cover: ["SUNDAY, JANUARY 3"], smile: 38.7 };
}

await daisyVideo({
  post: "daisy-jan-3",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    for (const c of [Q.morning, Q.at1255, Q.then - 0.55, Q.see])
      fx.whoosh(c - 0.2, 0.45, 0.3);
    fx.chime(Q.scorpio, 0.035);
    fx.boom(Q.jupiter, false);
    fx.snap(Q.half, 0.5);
    fx.whoosh(Q.half - 0.05, 0.2, 0.45);
    fx.chime(Q.sag + 0.2, 0.045);
    fx.chime(Q.atlas, 0.035);
  },
});
