// The daily post for January 14, 2027: Mercury and Uranus, an 8 day, and the Eight of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-14.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-14", {
  date: "2027-01-14",
  title: "January 14",
  n: 14,
  body: {
    from: 0.08,
    to: 26.42,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 3.04,
      plan: 5.7,
      number: 7.8,
      four: 8.96,
      build: 9.75,
      slowly: 10.5,
      card: 11.9,
      name: 13.04,
      hand: 14.4,
      beginning: 16.3,
      start: 18.0,
      write: 20.6,
      get: 23.1,
      atlas: 24.45,
      tell: 25.6,
    },
  },
  chart: {
    event: "mercury 120 uranus",
    bodies: ["mercury", "uranus"],
    sign: 10,
    when: "Early this morning\u2026",
    title: "Mercury and Uranus",
    sub: "an easy angle",
    line: ["A good day", "for a new idea"],
    angle: 120,
  },
  number: ["Eight likes", "to get things done"],
  card: {
    name: "Eight of Wands",
    line: "Nothing in their way",
  },
  advice: ["Write your idea down", "Do the first bit today"],
});
