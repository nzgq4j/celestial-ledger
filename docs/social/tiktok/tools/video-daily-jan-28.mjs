// The daily post for January 28, 2027: Venus and Jupiter, a 4 day, and the Nine of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-28.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-28", {
  date: "2027-01-28",
  title: "January 28",
  n: 28,
  body: {
    from: 0.08,
    to: 26.1,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 4.03,
      number: 6.6,
      four: 7.84,
      build: 8.63,
      slowly: 9.6,
      card: 11.26,
      name: 12.52,
      hand: 13.82,
      beginning: 16.04,
      start: 17.77,
      write: 20.72,
      get: 22.4,
      atlas: 23.84,
      tell: 25.28,
    },
  },
  chart: {
    event: "venus 120 jupiter",
    bodies: ["jupiter", "venus"],
    sign: 0,
    when: "Tonight\u2026",
    title: "Venus and Jupiter",
    sub: "an easy angle",
    line: ["A good night", "to treat yourself"],
    angle: 120,
  },
  number: ["Four likes", "to save things"],
  card: {
    name: "Nine of Pentacles",
    line: "Enjoying her garden",
  },
  advice: ["Use what you\u2019ve saved", "Let today be the day"],
});
