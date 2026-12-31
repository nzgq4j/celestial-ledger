// The daily post for January 13, 2027: the Moon and Neptune, a 7 day, and The Star.
// Usage: node docs/social/tiktok/tools/video-daily-jan-13.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-13", {
  date: "2027-01-13",
  title: "January 13",
  n: 13,
  body: {
    from: 0.08,
    to: 25.78,
    marks: {
      chart: 0.08,
      meets: 2.0,
      sign: 4.2,
      plan: 5.4,
      number: 7.95,
      four: 9.36,
      build: 10.2,
      slowly: 10.8,
      card: 11.85,
      name: 12.95,
      hand: 14.0,
      beginning: 15.5,
      start: 17.55,
      write: 19.6,
      get: 22.45,
      atlas: 23.9,
      tell: 24.96,
    },
  },
  chart: {
    event: "moon 0 neptune",
    bodies: ["neptune", "moon"],
    sign: 0,
    when: "This evening\u2026",
    title: "Moon and Neptune",
    sub: "in Aries",
    line: ["A good night", "to let your mind wander"],
  },
  number: ["Seven likes", "some quiet"],
  card: {
    name: "The Star",
    line: "Under a sky full of stars",
  },
  advice: ["Take ten minutes", "What would you love to do?"],
});
