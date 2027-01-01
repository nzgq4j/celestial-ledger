// The daily post for January 30, 2027: the Sun and Saturn, a 6 day, and the Queen of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-30.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-30", {
  date: "2027-01-30",
  title: "January 30",
  n: 30,
  body: {
    from: 0.07,
    to: 26.34,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 5.31,
      number: 7.33,
      four: 8.48,
      build: 9.43,
      slowly: 10.04,
      card: 11.63,
      name: 12.72,
      hand: 14.02,
      beginning: 15.28,
      start: 17.29,
      write: 18.08,
      get: 22.8,
      atlas: 24.16,
      tell: 25.52,
    },
  },
  chart: {
    event: "sun 60 saturn",
    bodies: ["sun", "saturn"],
    sign: 0,
    when: "Early this morning\u2026",
    title: "Sun and Saturn",
    sub: "a friendly angle",
    line: ["There\u2019s no need", "to rush today"],
    angle: 60,
  },
  number: ["Six likes", "to take care of things"],
  card: {
    name: "Queen of Pentacles",
    line: "One gold coin in her lap",
  },
  advice: ["Take care of", "one small thing"],
});
