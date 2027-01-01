// The daily post for January 26, 2027: the Moon enters Libra, a 2 day, and the Two of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-26.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-26", {
  date: "2027-01-26",
  title: "January 26",
  n: 26,
  body: {
    from: 0.08,
    to: 25.06,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 4.55,
      number: 6.48,
      four: 8.0,
      build: 8.63,
      slowly: 9.4,
      card: 10.59,
      name: 11.6,
      hand: 12.9,
      beginning: 13.36,
      start: 16.65,
      write: 19.28,
      get: 21.76,
      atlas: 23.16,
      tell: 24.28,
    },
  },
  chart: {
    event: "moon enters Libra",
    bodies: ["moon"],
    sign: 6,
    when: "Early this morning\u2026",
    title: "The Moon",
    sub: "moves into Libra",
    line: ["A good day", "to even things out"],
  },
  number: ["Two likes", "things to be fair"],
  card: {
    name: "Two of Pentacles",
    line: "Juggling on one foot",
  },
  advice: ["Working a lot lately?", "Do something you enjoy"],
});
