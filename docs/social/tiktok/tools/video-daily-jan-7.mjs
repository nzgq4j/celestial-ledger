// The daily post for January 7, 2027: the new Moon, a 1 day, and The Sun.
// Usage: node docs/social/tiktok/tools/video-daily-jan-7.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-7", {
  date: "2027-01-07",
  title: "January 7",
  n: 7,
  body: {
    from: 0.08,
    to: 26.8,
    marks: {
      chart: 0.08,
      meets: 2.24,
      sign: 2.68,
      plan: 5.3,
      number: 7.15,
      four: 8.32,
      build: 9.28,
      slowly: 9.9,
      card: 11.02,
      name: 12.0,
      hand: 13.1,
      beginning: 17.0,
      start: 19.0,
      write: 21.6,
      get: 23.3,
      atlas: 24.76,
      tell: 25.96,
    },
  },
  chart: {
    event: "sun 0 moon",
    bodies: ["sun", "moon"],
    sign: 9,
    when: "This afternoon\u2026",
    title: "New Moon",
    sub: "in Capricorn",
    line: ["A good day", "for a fresh start"],
  },
  number: ["One likes", "to go first"],
  card: { name: "The Sun", line: "The happiest card" },
  advice: ["What went right?", "Do a little more of it"],
});
