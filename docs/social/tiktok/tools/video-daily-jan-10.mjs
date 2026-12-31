// The daily post for January 10, 2027: the Moon and Jupiter, a 4 day, and Temperance.
// Usage: node docs/social/tiktok/tools/video-daily-jan-10.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-10", {
  date: "2027-01-10",
  title: "January 10",
  n: 10,
  body: {
    from: 0.08,
    to: 24.82,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.75,
      plan: 5.8,
      number: 8.1,
      four: 9.2,
      build: 10.0,
      slowly: 10.7,
      card: 11.9,
      name: 12.72,
      hand: 13.9,
      beginning: 16.45,
      start: 18.2,
      write: 19.5,
      get: 21.6,
      atlas: 22.95,
      tell: 24.0,
    },
  },
  chart: {
    event: "moon 180 jupiter",
    bodies: ["jupiter", "moon"],
    sign: 10,
    angle: 180,
    when: "Tonight\u2026",
    title: "Moon and Jupiter",
    sub: "right across the sky",
    line: ["It\u2019s easy to say yes", "to too much"],
  },
  number: ["Four likes", "a plan"],
  card: {
    name: "Temperance",
    line: "Doesn\u2019t spill a drop",
  },
  advice: ["Look at the week ahead", "Take one thing off"],
});
