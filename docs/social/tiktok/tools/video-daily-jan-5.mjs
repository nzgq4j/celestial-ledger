// The daily post for January 5, 2027: the Moon and Jupiter, an 8 day, and Strength.
// Usage: node docs/social/tiktok/tools/video-daily-jan-5.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-5", {
  date: "2027-01-05",
  title: "January 5",
  n: 5,
  body: {
    from: 0.08,
    to: 26.28,
    marks: {
      chart: 0.08,
      meets: 2.6,
      sign: 3.0,
      plan: 5.84,
      number: 7.7,
      four: 8.88,
      build: 9.84,
      slowly: 10.5,
      card: 11.84,
      name: 12.8,
      hand: 14.0,
      beginning: 17.3,
      start: 18.72,
      write: 21.3,
      get: 23.2,
      atlas: 24.36,
      tell: 25.4,
    },
  },
  chart: {
    event: "moon 120 jupiter",
    bodies: ["jupiter", "moon"],
    sign: 8,
    angle: 120,
    when: "This evening\u2026",
    title: "Moon and Jupiter",
    sub: "an easy angle",
    line: ["A good night", "to relax a little"],
  },
  number: ["Eight likes", "to get results"],
  card: { name: "Strength", line: "Gentle about it" },
  advice: ["Stop forcing one thing", "Ease off for a day"],
});
