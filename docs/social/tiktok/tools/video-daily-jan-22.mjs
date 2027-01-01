// The daily post for January 22, 2027: the full Moon, a 7 day, and The Moon.
// Usage: node docs/social/tiktok/tools/video-daily-jan-22.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-22", {
  date: "2027-01-22",
  title: "January 22",
  n: 22,
  body: {
    from: 0.08,
    to: 23.54,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 3.42,
      number: 5.55,
      four: 6.64,
      build: 7.51,
      slowly: 8.52,
      card: 9.84,
      name: 10.8,
      hand: 12.1,
      beginning: 12.88,
      start: 15.09,
      write: 17.6,
      get: 20.08,
      atlas: 21.64,
      tell: 22.76,
    },
  },
  chart: {
    event: "sun 180 moon",
    bodies: ["sun", "moon"],
    sign: 0,
    when: "This morning\u2026",
    title: "Full Moon",
    sub: "in Leo",
    line: ["A good day", "to see how far you\u2019ve come"],
    angle: 180,
  },
  number: ["Seven likes", "to look closer"],
  card: {
    name: "The Moon",
    line: "Both looking up",
  },
  advice: ["Go outside tonight", "What\u2019s changed this month?"],
});
