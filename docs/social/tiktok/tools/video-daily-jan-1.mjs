// The daily post for January 1, 2027: the Sun meets Mercury, a 4 day, and the Ace of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-1.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-1", {
  date: "2027-01-01",
  title: "January 1",
  n: 1,
  body: {
    from: 3.2,
    to: 28.62,
    marks: {
      chart: 3.2,
      meets: 5.04,
      sign: 5.92,
      plan: 7.92,
      number: 10.24,
      four: 11.36,
      build: 13.08,
      slowly: 13.6,
      card: 14.64,
      name: 15.68,
      hand: 17.04,
      beginning: 19.52,
      start: 22.08,
      write: 23.84,
      get: 25.28,
      atlas: 26.76,
      tell: 27.92,
    },
  },
  chart: {
    event: "sun 0 mercury",
    bodies: ["sun", "mercury"],
    sign: 9,
    when: "Just after noon\u2026",
    title: "Sun meets Mercury",
    sub: "in Capricorn",
    line: ["A good day", "to make a plan"],
  },
  number: ["Build things", "slowly"],
  card: { name: "Ace of Wands", line: "A small beginning" },
  advice: ["Start one thing today", "Write down the first step"],
});
