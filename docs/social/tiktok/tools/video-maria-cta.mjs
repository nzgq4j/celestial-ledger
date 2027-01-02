// María's opening line and her 5,000-follower closing, in Spanish: the counterparts of Daisy's two clips.
// The two are made as one film and cut at `closing`. Until daisy.mp4 exists, her still picture stands in.
// Usage: node docs/social/tiktok/tools/video-maria-cta.mjs [--still seconds,seconds dir]
import fs from "node:fs";
import path from "node:path";
import { FPS, POSTS } from "./lib/card-video.mjs";
import { numerals } from "./lib/daily.mjs";
import { daisyVideo } from "./lib/daisy.mjs";
import { theme } from "./lib/maria.mjs";

const post = "maria-cta",
  DIR = path.join(POSTS, post),
  filmed = fs.existsSync(path.join(DIR, "daisy.mp4"));

/* global Q, GOAL */
function film() {
  const W = 780, // the words stay clear of TikTok's buttons on the right
    goal = new Image();
  goal.src = GOAL;
  const CUT = [0, Q.closing];
  const fade = (t, at) => 1 - p(t, at - 0.05, 0.25);

  function scene(t) {
    back(t);
    if (t < Q.closing) {
      close(t, 0);
      text("Soy María", 540, 1340, 170, { max: W });
      ital("Así viene tu día.", 540, 1480 + lift(t, Q.day), 116, {
        ...inn(t, Q.day - 0.05, 0.25),
        fill: GOLD,
        max: W,
      });
      return;
    }
    close(t, Q.closing);
    const a = fade(t, Q.tap),
      b = fade(t, Q.see);
    if (a) {
      label("QUEREMOS LLEGAR A", 540, 1155, 42, {
        max: W,
        o: a * p(t, Q.closing + 0.05, 0.28),
      });
      const z = p(t, Q.goal, 0.25);
      if (z)
        at2(540, 1265, mix(1.3, 1.12, out(z)), () => {
          g.globalAlpha = z * a;
          g.drawImage(goal, -540, -140);
        });
      ital("seguidores este mes", 540, 1450 + lift(t, Q.month), 104, {
        o: a * p(t, Q.month, 0.25),
        fill: GOLD,
        max: W,
      });
    } else if (b) {
      const z = pop(t, Q.tap + 0.2);
      at2(540, 1310, z * (1 + 0.04 * Math.sin((t - Q.tap) * 9)), () => {
        g.globalAlpha = b;
        box(-230, -72, 460, 144, 72, GOLD, b);
        words("Seguir", 0, 24, 72, { o: b });
      });
    } else {
      text("A ver a dónde nos llevan", 540, 1195 + lift(t, Q.see + 0.2), 92, {
        ...inn(t, Q.see + 0.2),
        max: W,
      });
      text("las estrellas…", 540, 1320 + lift(t, Q.stars), 124, {
        ...inn(t, Q.stars - 0.1),
        max: W,
      });
      ital("juntos.", 540, 1445 + lift(t, Q.together), 124, {
        ...inn(t, Q.together - 0.05),
        fill: GOLD,
      });
    }
    text("celestialatlas.app", 540, 1555, 50, {
      font: "700 {}px 'Work Sans'",
      ...inn(t, Q.closing + 0.2),
    });
  }
  return {
    CUT,
    scene,
    smile: 11.5,
    cover: ["5,000", "Este mes", "con María"],
    ready: goal.decode(),
  };
}

await daisyVideo({
  post,
  film,
  sound(fx, Q) {
    fx.whoosh(Q.closing - 0.3, 0.7);
    fx.boom(Q.goal);
    fx.snap(Q.tap + 0.2, 0.5);
    fx.chime(Q.together);
  },
  data: { GOAL: numerals("5,000") },
  color: true,
  theme,
  ...(filmed
    ? {}
    : {
        track: Array.from({ length: Math.round(11.8 * FPS) }, () =>
          path.join(DIR, "art/maria.jpg"),
        ),
      }),
});
