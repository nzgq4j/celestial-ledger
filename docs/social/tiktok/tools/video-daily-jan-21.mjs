// The daily post for January 21, 2027: the Sun and Uranus, a 6 day, and the Nine of Cups.
// Usage: node docs/social/tiktok/tools/video-daily-jan-21.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-21", {
  date: "2027-01-21",
  title: "January 21",
  n: 21,
  body: {
    from: 0.08,
    to: 26.1,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 5.5,
      number: 7.33,
      four: 8.8,
      build: 9.35,
      slowly: 10.36,
      card: 11.44,
      name: 12.68,
      hand: 13.98,
      beginning: 16.32,
      start: 18.25,
      write: 20.24,
      get: 22.56,
      atlas: 24.12,
      tell: 25.36,
    },
  },
  chart: {
    event: "sun 120 uranus",
    bodies: ["sun", "uranus"],
    sign: 0,
    when: "Tonight\u2026",
    title: "Sun and Uranus",
    sub: "an easy angle",
    line: ["A good night", "to try something new"],
    angle: 120,
  },
  number: ["Six likes", "to be at home"],
  card: {
    name: "Nine of Cups",
    line: "Very pleased with himself",
  },
  advice: ["Cook something new", "Enjoy it either way"],
});
