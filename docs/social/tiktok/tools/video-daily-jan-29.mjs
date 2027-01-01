// The daily post for January 29, 2027: the last quarter Moon, a 5 day, and the Six of Swords.
// Usage: node docs/social/tiktok/tools/video-daily-jan-29.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-29", {
  date: "2027-01-29",
  title: "January 29",
  n: 29,
  body: {
    from: 0.08,
    to: 27.94,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 3.76,
      plan: 7.1,
      number: 9.12,
      four: 10.4,
      build: 11.31,
      slowly: 12.16,
      card: 13.4,
      name: 14.48,
      hand: 15.78,
      beginning: 16.24,
      start: 19.05,
      write: 22.32,
      get: 24.48,
      atlas: 25.92,
      tell: 27.16,
    },
  },
  chart: {
    event: "sun 90 moon",
    bodies: ["moon", "sun"],
    sign: 0,
    when: "Early this morning\u2026",
    title: "Last Quarter",
    sub: "smaller every night",
    line: ["A good day", "to leave something behind"],
    angle: 90,
  },
  number: ["Five likes", "to move on"],
  card: {
    name: "Six of Swords",
    line: "Across the water",
  },
  advice: ["That old argument?", "Let today be the last time"],
});
