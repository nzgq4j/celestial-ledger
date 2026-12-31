// The daily post for January 17, 2027: the Sun and Moon, a 2 day, and the Ten of Cups.
// Usage: node docs/social/tiktok/tools/video-daily-jan-17.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-17", {
  date: "2027-01-17",
  title: "January 17",
  n: 17,
  body: {
    from: 0.08,
    to: 24.02,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 5.02,
      number: 6.53,
      four: 7.76,
      build: 8.55,
      slowly: 9.36,
      card: 10.35,
      name: 11.36,
      hand: 12.66,
      beginning: 13.44,
      start: 16.49,
      write: 18.8,
      get: 20.48,
      atlas: 22.04,
      tell: 23.2,
    },
  },
  chart: {
    event: "sun 120 moon",
    bodies: ["sun", "moon"],
    sign: 0,
    when: "Late tonight\u2026",
    title: "Sun and Moon",
    sub: "an easy angle",
    line: ["A good day", "to slow down"],
    angle: 120,
  },
  number: ["Two likes", "to share"],
  card: {
    name: "Ten of Cups",
    line: "Under a rainbow",
  },
  advice: ["Eat with someone", "Leave your phone behind"],
});
