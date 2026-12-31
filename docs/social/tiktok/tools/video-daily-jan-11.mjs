// The daily post for January 11, 2027: the Moon and Uranus, a 5 day, and The Fool.
// Usage: node docs/social/tiktok/tools/video-daily-jan-11.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-11", {
  date: "2027-01-11",
  title: "January 11",
  n: 11,
  body: {
    from: 0.08,
    to: 24.98,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.75,
      plan: 5.4,
      number: 7.55,
      four: 8.72,
      build: 9.9,
      slowly: 10.6,
      card: 11.6,
      name: 12.75,
      hand: 13.76,
      beginning: 15.1,
      start: 17.25,
      write: 19.3,
      get: 21.5,
      atlas: 23.0,
      tell: 24.1,
    },
  },
  chart: {
    event: "moon 90 uranus",
    bodies: ["moon", "uranus"],
    sign: 11,
    when: "This morning\u2026",
    title: "Moon and Uranus",
    sub: "a tense angle",
    line: ["Leave a little room", "in your plans"],
    angle: 90,
  },
  number: ["Five likes", "a change"],
  card: {
    name: "The Fool",
    line: "One small bag and a dog",
  },
  advice: ["Do one thing differently", "Even the walk home"],
});
