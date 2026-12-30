// "How Each Sign Texts" (evergreen): the scenes and sound cues. Everything shared is in lib/daisy.mjs.
// Twelve message threads, one per sign, above Daisy. The closing chart is the example in sky.json.
// Usage: node docs/social/tiktok/tools/video-daisy-sign-texts.mjs [--still seconds,seconds dir]
import { daisyVideo } from "./lib/daisy.mjs";

/* global Q */
function film() {
  const SIGNS = [
    ["Aries", Q.aries, 0],
    ["Taurus", Q.taurus, 1],
    ["Gemini", Q.gemini, 2],
    ["Cancer", Q.cancer, 3],
    ["Leo", Q.leo, 0],
    ["Virgo", Q.virgo, 1],
    ["Libra", Q.libra, 2],
    ["Scorpio", Q.scorpio, 3],
    ["Sagittarius", Q.sag, 0],
    ["Capricorn", Q.cap, 1],
    ["Aquarius", Q.aqua, 2],
    ["Pisces", Q.pisces, 3],
  ];
  // fire, earth, air, water: bubble colors
  const TONE = [
    ["#ff8a5c", "#c93a3a"],
    ["#7fc98f", "#2f7d57"],
    ["#ffd98a", "#d9962f"],
    ["#8fb8ff", "#4a5fd0"],
  ];
  const CUT = [0, ...SIGNS.map((s) => s[1]), Q.so, Q.see].map((x) =>
    Math.max(0, x - E),
  );
  const UI = "700 {}px 'Work Sans'";
  const pop = (t, at) => {
    const x = p(t, at, 0.22);
    return x && 0.75 + 0.25 * x + 0.22 * Math.sin(x * Math.PI) * (1 - x);
  };

  function glyphDisc(i, x, y, r, o = 1) {
    if (o <= 0) return;
    const [a, b] = TONE[i % 4];
    g.save();
    g.globalAlpha *= o;
    const l = g.createLinearGradient(x, y - r, x, y + r);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = PALE;
    g.lineWidth = Math.max(2, r * 0.07);
    g.stroke();
    g.fillStyle = IVORY;
    g.font = `${r * 1.2}px Sym`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(`${String.fromCharCode(0x2648 + i)}\uFE0E`, x, y + r * 0.06);
    g.restore();
  }
  // A bubble grows from its own corner. Theirs sit on the left in the sign's color, yours on the right.
  function shell(t, at, y, w, h, { i = 0, mine = false, r = 52 } = {}, inside) {
    const z = pop(t, at);
    if (!z) return;
    const x = mine ? 1080 - 70 - w : 70,
      ox = mine ? x + w : x,
      oy = y + h;
    g.save();
    g.globalAlpha *= p(t, at, 0.1);
    g.translate(ox, oy);
    g.scale(z, z);
    g.translate(-ox, -oy);
    g.shadowColor = "rgba(8,3,16,.6)";
    g.shadowBlur = 30;
    if (mine) g.fillStyle = "#4b3a68";
    else {
      const l = g.createLinearGradient(0, y, 0, y + h);
      l.addColorStop(0, TONE[i % 4][0]);
      l.addColorStop(1, TONE[i % 4][1]);
      g.fillStyle = l;
    }
    g.beginPath();
    g.roundRect(x, y, w, h, mine ? [r, r, 12, r] : [r, r, r, 12]);
    g.fill();
    g.shadowBlur = 0;
    inside(x, y, w, h);
    g.restore();
  }
  function bubble(t, at, y, s, o = {}) {
    const size = o.size ?? 58;
    g.font = UI.replace("{}", size);
    const w = g.measureText(s).width + 84,
      h = size * 1.75;
    shell(t, at, y, w, h, o, (x) =>
      text(s, x + 42, y + h / 2 + size * 0.35, size, {
        font: UI,
        align: "left",
        shadow: 0,
        max: 2000,
        fill: o.mine ? IVORY : "#1a0b2c",
      }),
    );
  }
  function typing(t, from, to, y, i) {
    if (t < from || t >= to) return;
    shell(t, from, y, 190, 100, { i }, (x) => {
      for (let k = 0; k < 3; k++) {
        g.fillStyle = "#1a0b2c";
        g.globalAlpha = 0.35 + 0.5 * Math.max(0, Math.sin(t * 9 - k * 0.9));
        g.beginPath();
        g.arc(x + 50 + k * 45, y + 50, 13, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    });
  }
  const note = (t, at, y, s, right = false) =>
    text(s, right ? 1006 : 78, y, 34, {
      font: UI,
      align: right ? "right" : "left",
      fill: "#cdbfe6",
      o: p(t, at, 0.15),
    });
  // Daisy's punchline, just above her head
  const punch = (t, at, s, fill = GOLD) =>
    ital(s, 540, 812 + lift(t, at), 104, { ...inn(t, at, 0.15), fill });

  const THREAD = [
    // Aries: four messages before you have read one
    (t, i) => {
      ["hey", "HEY", "are you up", "ok calling you"].forEach((s, k) =>
        bubble(t, Q.sent - 0.05 + k * 0.17, 262 + k * 112, s, { i, size: 52 }),
      );
      note(t, Q.before, 752, "4 unread");
    },
    (t, i) => {
      bubble(t, Q.taurus, 270, "dinner friday? 7:30?", { mine: true });
      typing(t, Q.taurus + 0.35, Q.kay - 0.05, 420, i);
      bubble(t, Q.kay - 0.05, 420, "K.", { i, size: 76 });
      punch(t, Q.love - 0.05, "With love.");
    },
    // Gemini: three subjects at once
    (t, i) => {
      bubble(t, Q.conv - 0.05, 262, "wait, did you see it??", { i, size: 52 });
      bubble(t, Q.conv + 0.3, 382, "also I might move", { i, size: 52 });
      bubble(t, Q.conv + 0.65, 502, "do crabs have knees", { i, size: 52 });
      punch(t, Q.you - 0.05, "All with you.");
    },
    (t, i) => {
      bubble(t, Q.cancer, 270, "I got the promotion!!", { mine: true });
      typing(t, Q.cancer + 0.3, Q.eat - 0.05, 420, i);
      bubble(t, Q.eat - 0.05, 420, "did you eat?", { i, size: 72 });
    },
    // Leo: a voice note
    (t, i) => {
      shell(t, Q.voice - 0.05, 320, 860, 200, { i, r: 70 }, (x, y) => {
        g.fillStyle = "#1a0b2c";
        g.beginPath();
        g.arc(x + 100, y + 100, 58, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = PALE;
        g.beginPath();
        g.moveTo(x + 82, y + 68);
        g.lineTo(x + 82, y + 132);
        g.lineTo(x + 134, y + 100);
        g.fill();
        const now = p(t, Q.voice + 0.1, 9);
        for (let k = 0; k < 30; k++) {
          const h =
            22 +
            84 *
              Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.6 + 1)) *
              (0.85 + 0.15 * Math.sin(t * 8 + k));
          line(
            [x + 195 + k * 16, y + 100 - h / 2],
            [x + 195 + k * 16, y + 100 + h / 2],
            8,
            k / 30 < now ? IVORY : "#1a0b2c",
            k / 30 < now ? 1 : 0.75,
          );
        }
        text("6:00", x + 812, y + 116, 46, {
          font: UI,
          align: "right",
          shadow: 0,
          fill: "#1a0b2c",
        });
      });
      punch(t, Q.six - 0.05, "Six minutes.");
    },
    (t, i) => {
      bubble(t, Q.virgo, 270, "your the best", { mine: true, size: 66 });
      typing(t, Q.virgo + 0.35, Q.fixed, 430, i);
      bubble(t, Q.fixed, 430, "*you\u2019re", { i, size: 76 });
      punch(t, Q.yours - 0.05, "Yours.");
    },
    (t, i) => {
      bubble(t, Q.libra, 270, "pizza or sushi?", { mine: true });
      bubble(t, Q.whatever - 0.05, 420, "whatever you want!", { i, size: 66 });
      punch(t, Q.test - 0.05, "It\u2019s a test.");
    },
    // Scorpio: nothing but the read receipt
    (t) => {
      bubble(t, Q.scorpio, 330, "are we ok?", { mine: true, size: 72 });
      note(t, Q.read - 0.05, 512, "Read", true);
      const o = p(t, Q.at214 - 0.05, 0.15);
      text("2:14 AM", 540, 760 + lift(t, Q.at214), 190, { o, fill: "#a9c4ff" });
    },
    (t, i) => {
      bubble(t, Q.sag, 262, "brunch sunday?", { mine: true, size: 54 });
      note(t, Q.sag + 0.1, 398, "two weeks ago", true);
      // a photograph from a mountain in Peru
      shell(t, Q.replied - 0.05, 420, 470, 300, { i, r: 40 }, (x, y, w, h) => {
        g.save();
        g.beginPath();
        g.roundRect(x + 12, y + 12, w - 24, h - 24, 30);
        g.clip();
        const l = g.createLinearGradient(0, y, 0, y + h);
        l.addColorStop(0, "#6fb7e8");
        l.addColorStop(1, "#ffe3b0");
        g.fillStyle = l;
        g.fillRect(x, y, w, h);
        const hill = (c, pts) => {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x, y + h);
          pts.forEach(([a, b]) => g.lineTo(x + a * w, y + b * h));
          g.lineTo(x + w, y + h);
          g.fill();
        };
        hill("#7a8fb5", [
          [0, 0.6],
          [0.2, 0.35],
          [0.38, 0.55],
          [0.6, 0.12],
          [0.74, 0.16],
          [0.9, 0.5],
          [1, 0.45],
        ]);
        hill("#4d7d55", [
          [0, 0.72],
          [0.3, 0.62],
          [0.52, 0.45],
          [0.66, 0.3],
          [0.78, 0.5],
          [1, 0.75],
        ]);
        for (let k = 0; k < 4; k++)
          hill(["#8fae62", "#7d9f56", "#a9bd74", "#6f8f4c"][k], [
            [0, 0.76 + k * 0.06],
            [0.5, 0.7 + k * 0.07],
            [1, 0.8 + k * 0.05],
          ]);
        g.restore();
      });
      bubbleAt(t, Q.weeks - 0.05, 560, 520, "yes!!", i);
      punch(t, Q.peru - 0.05, "From Peru.");
    },
    (t, i) => {
      bubble(t, Q.cap, 262, "I love you so much!!", { mine: true, size: 60 });
      typing(t, Q.cap + 0.3, Q.noted - 0.05, 420, i);
      bubble(t, Q.noted - 0.05, 420, "Noted.", { i, size: 80 });
      punch(t, Q.affection - 0.05, "That was affection.");
    },
    // Aquarius: a link card
    (t, i) => {
      shell(t, Q.link - 0.05, 290, 800, 330, { i, r: 46 }, (x, y, w, h) => {
        g.fillStyle = "#24123f";
        g.beginPath();
        g.roundRect(x + 16, y + 16, w - 32, 170, 32);
        g.fill();
        // an octopus, waving
        g.save();
        g.translate(x + w / 2, y + 88);
        g.fillStyle = "#e98fb0";
        g.strokeStyle = "#e98fb0";
        g.lineCap = "round";
        g.lineWidth = 15;
        for (let k = 0; k < 6; k++) {
          const a = (k - 2.5) * 34;
          g.beginPath();
          g.moveTo(a * 0.5, 14);
          g.quadraticCurveTo(
            a * 1.2,
            34,
            a * 1.5,
            60 - 16 * Math.sin(t * 5 + k),
          );
          g.stroke();
        }
        g.beginPath();
        g.ellipse(0, -12, 50, 46, 0, 0, Math.PI * 2);
        g.fill();
        for (const e of [-18, 18]) {
          g.fillStyle = IVORY;
          g.beginPath();
          g.arc(e, -4, 12, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#1a0b2c";
          g.beginPath();
          g.arc(e + 3, -3, 6, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        const ink = { font: UI, align: "left", shadow: 0, fill: "#1a0b2c" };
        text("Octopuses have three hearts", x + 36, y + 246, 46, {
          ...ink,
          max: w - 72,
        });
        text("47 min read", x + 36, y + h - 28, 34, { ...ink, o: 0.7 });
      });
      punch(t, Q.nocontext - 0.05, "No context.");
    },
    // Pisces: a song
    (t, i) => {
      shell(t, Q.song - 0.05, 290, 800, 230, { i, r: 46 }, (x, y) => {
        const cx = x + 122,
          cy = y + 115;
        g.fillStyle = "#1a0b2c";
        g.beginPath();
        g.arc(cx, cy, 88, 0, Math.PI * 2);
        g.fill();
        for (const r of [72, 58, 44]) arc(cx, cy, r, 2, "#6f5a8f");
        g.fillStyle = "#ffd98a";
        g.beginPath();
        g.arc(cx, cy, 28, 0, Math.PI * 2);
        g.fill();
        line(
          [cx, cy],
          [cx + Math.cos(t * 3) * 78, cy + Math.sin(t * 3) * 78],
          4,
          "#cdbfe6",
          0.6,
        );
        const ink = { font: UI, align: "left", shadow: 0, fill: "#1a0b2c" };
        text("Rain on a Tuesday", x + 246, y + 92, 52, { ...ink, max: 510 });
        text("slowed + sad", x + 246, y + 142, 36, { ...ink, o: 0.7 });
        line([x + 250, y + 184], [x + 750, y + 184], 8, "#1a0b2c", 0.3);
        line(
          [x + 250, y + 184],
          [x + 250 + 500 * p(t, Q.song, 8), y + 184],
          8,
          "#1a0b2c",
        );
      });
      const a = t < Q.means + 0.55;
      text(
        "You\u2019re supposed to know",
        540,
        690,
        88,
        inn(t, Q.means - 0.05, 0.15),
      );
      if (!a)
        ital("what it means.", 540, 815 + lift(t, Q.means + 0.6), 104, {
          ...inn(t, Q.means + 0.6, 0.15),
          fill: GOLD,
        });
    },
  ];
  function bubbleAt(t, at, x, y, s, i) {
    g.save();
    g.translate(x - 70, 0);
    bubble(t, at, y, s, { i, size: 70 });
    g.restore();
  }

  function scene(t) {
    const k = CUT.filter((c) => c <= t).length - 1,
      s = CUT[k];
    if (k === 0) {
      back(t);
      close(t, 0);
      if (t < Q.im - E) {
        text("I can tell your sign", 540, 1300, 122);
        ital("from your last text.", 540, 1440, 130, { fill: GOLD });
        typing(t, 2.35, Q.im, 1520, 2);
      } else {
        ital("I\u2019m Daisy.", 540, 1300 + lift(t, Q.im), 115, {
          ...inn(t, Q.im - 0.05, 0.15),
          fill: GOLD,
        });
        text(
          "Let\u2019s begin.",
          540,
          1455 + lift(t, Q.begin),
          165,
          inn(t, Q.begin - 0.05, 0.15),
        );
      }
    } else if (k <= 12) {
      const i = k - 1;
      back(t, i % 4 === 0 ? 0.3 : 0);
      wide(t, i % 2 ? s - 5 : s); // every other thread is framed a little tighter
      // the contact at the top of the thread
      g.fillStyle = "rgba(11,6,20,.5)";
      g.fillRect(0, 0, 1080, 222);
      line([0, 222], [1080, 222], 2, GOLD, 0.35);
      glyphDisc(i, 130, 140, 58 * pop(t, s));
      text(SIGNS[i][0], 215, 168, 104, { align: "left", ...inn(t, s, 0.1) });
      label(`${k} / 12`, 1000, 158, 30, { align: "right", o: 0.8 });
      THREAD[i](t, i);
    } else if (k === 13) {
      back(t);
      close(t, s);
      text("So, which one", 540, 1320, 130, inn(t, s, 0.12));
      ital("are you?", 540, 1470 + lift(t, Q.which), 170, {
        ...inn(t, Q.which, 0.15),
        fill: GOLD,
      });
      for (let i = 0; i < 12; i++)
        glyphDisc(i, 95 + i * 81, 1590, 34 * pop(t, s + 0.1 + i * 0.05));
    } else
      ending(t, s, {
        says: "See your whole chart.",
        tag: "ALL TWELVE SIGNS",
      });
  }
  return {
    CUT,
    scene,
    cover: ["ALL 12 SIGNS", "How Each Sign Texts", "According to Daisy", 1565],
    smile: 46.7,
  };
}

await daisyVideo({
  post: "daisy-sign-texts",
  film,
  sound(fx, Q) {
    fx.chime(0.05, 0.03);
    const heads = [
      Q.aries,
      Q.taurus,
      Q.gemini,
      Q.cancer,
      Q.leo,
      Q.virgo,
      Q.libra,
      Q.scorpio,
      Q.sag,
      Q.cap,
      Q.aqua,
      Q.pisces,
    ];
    for (const c of heads) fx.whoosh(c - 0.16, 0.3, 0.2);
    for (let k = 0; k < 4; k++) fx.snap(Q.sent - 0.05 + k * 0.17, 0.3);
    for (const c of [
      Q.kay,
      Q.conv,
      Q.conv + 0.35,
      Q.conv + 0.7,
      Q.eat,
      Q.voice,
      Q.fixed,
      Q.whatever,
      Q.replied,
      Q.noted,
      Q.link,
      Q.song,
    ])
      fx.snap(c - 0.05, 0.3);
    fx.boom(Q.at214, false);
    fx.chime(Q.which, 0.04);
    fx.whoosh(Q.see - 0.2, 0.45, 0.3);
    fx.chime(Q.atlas, 0.035);
  },
});
