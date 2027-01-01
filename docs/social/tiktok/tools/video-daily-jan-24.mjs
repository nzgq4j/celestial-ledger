// The daily post for January 24, 2027: the Moon and Mars, a 9 day, and the Ten of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-24.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-24", {
  date: "2027-01-24",
  title: "January 24",
  n: 24,
  body: {
    from: 0.08,
    to: 24.98,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 3.66,
      number: 5.48,
      four: 6.64,
      build: 7.51,
      slowly: 8.2,
      card: 9.56,
      name: 10.64,
      hand: 11.94,
      beginning: 12.24,
      start: 17.69,
      write: 20.36,
      get: 21.44,
      atlas: 22.96,
      tell: 24.16,
    },
  },
  chart: {
    event: "moon 0 mars",
    bodies: ["mars", "moon"],
    sign: 5,
    when: "This evening\u2026",
    title: "Moon and Mars",
    sub: "in Virgo",
    line: ["A good night", "to clean something up"],
  },
  number: ["Nine likes", "to clear things out"],
  card: {
    name: "Ten of Wands",
    line: "Carrying ten at once",
  },
  advice: ["Find one thing", "Give it away"],
});
