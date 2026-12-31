// The daily post for January 9, 2027: the Moon and Saturn, a 3 day, and the Three of Pentacles.
// Usage: node docs/social/tiktok/tools/video-daily-jan-9.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-9", {
  date: "2027-01-09",
  title: "January 9",
  n: 9,
  body: {
    from: 0.08,
    to: 26.8,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.7,
      plan: 5.4,
      number: 7.6,
      four: 8.64,
      build: 9.7,
      slowly: 10.4,
      card: 11.52,
      name: 12.6,
      hand: 14.0,
      beginning: 17.52,
      start: 19.6,
      write: 21.6,
      get: 23.5,
      atlas: 24.8,
      tell: 26.0,
    },
  },
  chart: {
    event: "moon 60 saturn",
    bodies: ["moon", "saturn"],
    sign: 10,
    angle: 60,
    when: "This morning\u2026",
    title: "Moon and Saturn",
    sub: "a friendly angle",
    line: ["A good day", "to get things done"],
  },
  number: ["Three likes", "to make things"],
  card: {
    name: "Three of Pentacles",
    line: "Not all by himself",
  },
  advice: ["What are you stuck on?", "Ask someone to help"],
});
