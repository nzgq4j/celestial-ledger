// "Ask It a Better Question" (Daisy, how to read): the scenes and sound cues. Everything shared is in
// lib/how-to.mjs and lib/daisy.mjs.
// Usage: node docs/social/tiktok/tools/video-daisy-better-questions.mjs [--still seconds,seconds dir]
import { howTo } from "./lib/how-to.mjs";

/* global Q, ART, APP */
function film() {
  const hermit = new Image();
  hermit.src = ART.hermit;
  hermit.style.display = "none";
  document.body.append(hermit);
  const card = (x, y, w, rot, o = 1) => {
    if (o <= 0) return;
    g.save();
    g.globalAlpha *= o;
    g.translate(x, y);
    g.rotate(rot);
    g.shadowColor = "rgba(255,214,120,.65)";
    g.shadowBlur = w * 0.2;
    g.drawImage(hermit, -w / 2, -w * 0.8, w, w * 1.6);
    g.restore();
  };
  const [from, back_] = APP;
  const CUT = [0, from, Q.appSays, Q.okay - E, Q.before - E, Q.save - E, back_];

  function open(t) {
    close(t, 0, { halo: 0 });
    // the card arrives beside her, then sulks
    const u = out(p(t, Q.hermit + 0.25, 0.4)),
      shake =
        Math.sin((t - Q.annoyed) * 22) *
        0.05 *
        Math.exp(-Math.max(0, t - Q.annoyed) * 2.5) *
        p(t, Q.annoyed, 0.05);
    if (t < Q.ask - E) {
      label("HOW TO READ TAROT", 540, 1290, 36);
      text("Ask it a better", 540, 1420, 128);
      ital("question.", 540, 1550, 150, { fill: GOLD });
    } else if (t < Q.hermit - E) {
      label("YOU ASK THE CARDS", 540, 1290, 36, inn(t, Q.ask, 0.15));
      ital(
        "\u201CShould I take it?\u201D",
        540,
        1440 + lift(t, Q.should),
        132,
        {
          ...inn(t, Q.should - 0.05, 0.12),
          fill: GOLD,
        },
      );
    } else if (t < Q.that - E) {
      label("YOU GET", 540, 1290, 36, inn(t, Q.hermit, 0.1));
      text(
        "The Hermit",
        540,
        1440 + lift(t, Q.hermit),
        160,
        inn(t, Q.hermit, 0.12),
      );
    } else if (t < Q.annoyed - E) {
      text("Not a yes.", 540, 1350, 128, inn(t, Q.that, 0.1));
      ital("Not a no.", 540, 1490 + lift(t, Q.that + 1), 138, {
        ...inn(t, Q.that + 1, 0.12),
        fill: GOLD,
      });
    } else {
      text("Now you\u2019re annoyed", 540, 1350, 112, inn(t, Q.annoyed, 0.1));
      ital("at a card.", 540, 1490 + lift(t, Q.annoyed + 0.8), 138, {
        ...inn(t, Q.annoyed + 0.8, 0.12),
        fill: GOLD,
      });
    }
    card(858, 985 + 260 * (1 - u), 250, 0.1 * u + shake, u);
  }
  // a gold outline that breathes, around a part of the app's screen
  const ringed = (t, a, b, x, y, w, h) => {
    const o = p(t, a, 0.25) * (1 - p(t, b - 0.2, 0.2));
    if (!o) return;
    g.save();
    g.globalAlpha = o * (0.75 + 0.25 * Math.sin((t - a) * 5));
    g.strokeStyle = GOLD;
    g.lineWidth = 7;
    g.shadowColor = GOLD;
    g.shadowBlur = 28;
    g.beginPath();
    g.roundRect(x, y, w, h, 40);
    g.stroke();
    g.restore();
  };
  function middle(t) {
    app(t, [
      [Q.try, Q.appSays - 0.1, 1.22, 540, 1700],
      [Q.okay + 0.05, Q.before - 0.1, 1.22, 540, 1700],
    ]);
    ringed(t, Q.step - 0.1, Q.okay - 0.1, 14, 486, 1052, 262);
    ringed(t, Q.save, Q.save + 0.75, 540, 1412, 528, 130);
    ringed(t, Q.before + 0.2, Q.save - 0.1, 14, 766, 1052, 242);
    says(
      t,
      [
        [Q.try, Q.what - 0.04, "Try asking\u2026"],
        [
          Q.what - 0.04,
          Q.same - 0.1,
          "\u201CWhat do I need to figure out",
          "before I answer them?\u201D",
        ],
        [Q.same - 0.05, Q.appSays - 0.1, "Same card."],
        [
          Q.okay,
          Q.night - 0.05,
          "Stop asking everyone",
          "you know what they\u2019d do.",
        ],
        [Q.night, Q.before - 0.1, "Take a night with it."],
      ],
      1400,
    );
    says(
      t,
      [
        [Q.before, Q.loud - 0.06, "Before you tap Daily Draw\u2026"],
        [Q.loud, Q.ifit - 0.1, "Say your question out loud."],
        [Q.ifit, Q.change - 0.06, "Can it be answered yes or no?"],
        [Q.change, Q.save - 0.08, "Change it."],
      ],
      1330,
    );
    says(
      t,
      [
        [Q.save, Q.write - 0.05, "Save the reading."],
        [Q.write, Q.because - 0.15, "Write your question in the note."],
      ],
      1010,
    );
  }
  function ending(t) {
    back(t, 0.25);
    const u = out(p(t, back_, 0.5)),
      cy = 660,
      r = 400 * mix(0.9, 1, u),
      size = r * 2 * 1.5;
    daisy(540 - size / 2, cy - size * 0.36, size, { circle: [540, cy, r] });
    arc(540, cy, r, 7, GOLD);
    text("You will forget", 540, 1230, 112, inn(t, Q.because + 0.4, 0.12));
    ital("what you asked.", 540, 1350 + lift(t, Q.forget), 122, {
      ...inn(t, Q.forget - 0.05, 0.12),
      fill: GOLD,
    });
    const s = Q.forget + 0.55;
    label("CELESTIAL ATLAS", 540, 1475 + lift(t, s), 54, inn(t, s, 0.25));
    text("celestialatlas.app", 540, 1560, 64, {
      ...inn(t, s + 0.15, 0.25),
      font: UI,
    });
  }
  return {
    CUT,
    scene(t) {
      if (t < from) (back(t), open(t));
      else if (t < back_) middle(t);
      else ending(t);
    },
    halo: () => card(858, 985, 250, 0.1),
    cover: ["HOW TO READ TAROT", "Ask It a Better", "Question", 1565],
    smile: 33.6,
  };
}

await howTo({
  post: "daisy-better-questions",
  // the first frame after "at a card", so the app is up as she says "Try"
  app: (Q) => [
    [8.8667, 6.6, 0.35],
    [Q.same, 7.4, 0.3],
    [Q.appSays, 9.52, 0.9],
    [Q.okay - 0.06, 7.9, 0.1],
    [Q.before - 0.06, 1.7, 0.35],
    [Q.save - 0.06, 13.45, 1.9],
    [Q.write, 18.4, 3.6],
  ],
  end: () => 30.4667,
  film,
  sound(fx, Q) {
    fx.whoosh(0, 0.8, 0.3);
    fx.snap(Q.should, 0.26);
    fx.whoosh(Q.hermit + 0.15, 0.4, 0.3);
    fx.boom(Q.hermit + 0.4, false);
    fx.snap(Q.annoyed + 0.8, 0.28);
    for (const c of [8.87, Q.before, Q.save, 30.47])
      fx.whoosh(c - 0.2, 0.45, 0.3);
    fx.chime(Q.what, 0.03);
    fx.snap(Q.change, 0.3);
    fx.chime(Q.forget + 0.55, 0.035);
  },
});
