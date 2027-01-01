// The daily post for January 31, 2027: Mercury enters Pisces, a 7 day, and The World.
// Usage: node docs/social/tiktok/tools/video-daily-jan-31.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-31", {
  date: "2027-01-31",
  title: "January 31",
  n: 31,
  body: {
    from: 0.08,
    to: 26.02,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 3.56,
      number: 5.76,
      four: 6.88,
      build: 7.94,
      slowly: 8.68,
      card: 9.88,
      name: 10.8,
      hand: 11.9,
      beginning: 12.2,
      start: 19.13,
      write: 21.52,
      get: 22.72,
      atlas: 24.08,
      tell: 25.2,
    },
  },
  chart: {
    event: "mercury enters Pisces",
    bodies: ["mercury"],
    sign: 11,
    when: "This evening\u2026",
    title: "Mercury",
    sub: "moves into Pisces",
    line: ["A good night", "to say how you feel"],
  },
  number: ["Seven likes", "to look back"],
  card: {
    name: "The World",
    line: "Dancing inside a wreath",
  },
  advice: ["What was the best part?", "Write it down"],
});
