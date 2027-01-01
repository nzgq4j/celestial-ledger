// The daily post for January 23, 2027: the Moon and Jupiter, an 8 day, and the Six of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-23.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-23", {
  date: "2027-01-23",
  title: "January 23",
  n: 23,
  body: {
    from: 0.08,
    to: 24.18,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 3.79,
      number: 6.0,
      four: 7.2,
      build: 7.91,
      slowly: 8.8,
      card: 10.05,
      name: 11.24,
      hand: 12.54,
      beginning: 14.48,
      start: 16.69,
      write: 17.44,
      get: 20.88,
      atlas: 22.28,
      tell: 23.36,
    },
  },
  chart: {
    event: "moon 0 jupiter",
    bodies: ["jupiter", "moon"],
    sign: 4,
    when: "This evening\u2026",
    title: "Moon and Jupiter",
    sub: "in Leo",
    line: ["A good night", "to be proud of yourself"],
  },
  number: ["Eight likes", "to reach a goal"],
  card: {
    name: "Six of Wands",
    line: "Everyone comes to cheer",
  },
  advice: ["Tell someone", "What did you do well?"],
});
