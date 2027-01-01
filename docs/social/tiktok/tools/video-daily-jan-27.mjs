// The daily post for January 27, 2027: Mercury and Jupiter, a 3 day, and Justice.
// Usage: node docs/social/tiktok/tools/video-daily-jan-27.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-27", {
  date: "2027-01-27",
  title: "January 27",
  n: 27,
  body: {
    from: 0.08,
    to: 25.3,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 4.35,
      number: 7.68,
      four: 8.88,
      build: 9.67,
      slowly: 10.44,
      card: 11.71,
      name: 12.8,
      hand: 14.1,
      beginning: 15.64,
      start: 17.37,
      write: 19.68,
      get: 21.84,
      atlas: 23.4,
      tell: 24.52,
    },
  },
  chart: {
    event: "mercury 180 jupiter",
    bodies: ["jupiter", "mercury"],
    sign: 0,
    when: "This morning\u2026",
    title: "Mercury and Jupiter",
    sub: "right across the sky",
    line: ["A story might sound", "better than it is"],
    angle: 180,
  },
  number: ["Three likes", "a good story"],
  card: {
    name: "Justice",
    line: "Weighing both sides",
  },
  advice: ["Before you say yes", "Ask one more question"],
});
