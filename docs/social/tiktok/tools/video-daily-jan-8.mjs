// The daily post for January 8, 2027: the Moon and Venus, a 2 day, and The High Priestess.
// Usage: node docs/social/tiktok/tools/video-daily-jan-8.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-8", {
  date: "2027-01-08",
  title: "January 8",
  n: 8,
  body: {
    from: 0.08,
    to: 25.94,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.7,
      plan: 5.44,
      number: 7.5,
      four: 8.64,
      build: 9.6,
      slowly: 10.4,
      card: 11.5,
      name: 12.5,
      hand: 14.0,
      beginning: 16.08,
      start: 17.9,
      write: 20.7,
      get: 22.75,
      atlas: 24.0,
      tell: 25.2,
    },
  },
  chart: {
    event: "moon 60 venus",
    bodies: ["venus", "moon"],
    sign: 10,
    angle: 60,
    when: "This evening\u2026",
    title: "Moon and Venus",
    sub: "a friendly angle",
    line: ["A good night", "with someone you like"],
  },
  number: ["Two likes", "company"],
  card: {
    name: "The High Priestess",
    line: "She doesn\u2019t say a word",
  },
  advice: ["Ask a real question", "Then just listen"],
});
