// The daily post for January 12, 2027: the Moon and Mars, a 6 day, and the Six of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-12.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-12", {
  date: "2027-01-12",
  title: "January 12",
  n: 12,
  body: {
    from: 0.08,
    to: 25.86,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 3.28,
      plan: 5.7,
      number: 8.2,
      four: 9.6,
      build: 10.3,
      slowly: 10.92,
      card: 11.85,
      name: 12.92,
      hand: 14.5,
      beginning: 16.16,
      start: 17.75,
      write: 20.45,
      get: 22.45,
      atlas: 23.9,
      tell: 25.0,
    },
  },
  chart: {
    event: "moon 180 mars",
    bodies: ["mars", "moon"],
    sign: 11,
    when: "Early this morning\u2026",
    title: "Moon and Mars",
    sub: "right across the sky",
    line: ["You might feel", "a little restless"],
    angle: 180,
  },
  number: ["Six likes", "to help"],
  card: {
    name: "Six of Pentacles",
    line: "He\u2019s giving some away",
  },
  advice: ["Do someone a favor", "Don\u2019t wait to be asked"],
});
