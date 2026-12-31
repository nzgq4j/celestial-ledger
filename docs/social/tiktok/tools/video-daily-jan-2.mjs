// The daily post for January 2, 2027: the Moon and Mercury, a 5 day, and the Six of Cups.
// Usage: node docs/social/tiktok/tools/video-daily-jan-2.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-2", {
  date: "2027-01-02",
  title: "January 2",
  n: 2,
  body: {
    from: 0.08,
    to: 27.08,
    marks: {
      chart: 0.08,
      meets: 3.3,
      sign: 3.7,
      plan: 6.35,
      number: 8.16,
      four: 9.36,
      build: 11.12,
      slowly: 12.0,
      card: 12.39,
      name: 13.56,
      hand: 15.16,
      beginning: 17.04,
      start: 18.56,
      write: 21.44,
      get: 23.56,
      atlas: 24.96,
      tell: 26.28,
    },
  },
  chart: {
    event: "moon 60 mercury",
    bodies: ["moon", "mercury"],
    sign: 7,
    angle: 60,
    when: "Early this morning\u2026",
    title: "Moon and Mercury",
    sub: "a friendly angle",
    line: ["A good day", "to get in touch"],
  },
  number: ["Try something", "new"],
  card: { name: "Six of Cups", line: "Just to be kind" },
  advice: ["Think of one person", "Send them a message"],
});
