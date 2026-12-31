// The daily post for January 15, 2027: the first quarter Moon, a 9 day, and the Seven of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-15.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-15", {
  date: "2027-01-15",
  title: "January 15",
  n: 15,
  body: {
    from: 0.08,
    to: 25.86,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 3.44,
      plan: 5.87,
      number: 7.92,
      four: 9.12,
      build: 10.18,
      slowly: 10.88,
      card: 12.19,
      name: 13.4,
      hand: 14.7,
      beginning: 16.32,
      start: 18.25,
      write: 20.52,
      get: 22.24,
      atlas: 23.88,
      tell: 25.08,
    },
  },
  chart: {
    event: "sun 90 moon",
    bodies: ["sun", "moon"],
    sign: 0,
    when: "This afternoon\u2026",
    title: "First Quarter",
    sub: "half the Moon is lit",
    line: ["A good day", "to check on things"],
    angle: 90,
  },
  number: ["Nine likes", "to wrap things up"],
  card: {
    name: "Seven of Pentacles",
    line: "What he\u2019s grown so far",
  },
  advice: ["What did you start?", "Do you want to keep going?"],
});
