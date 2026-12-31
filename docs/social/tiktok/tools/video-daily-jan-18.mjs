// The daily post for January 18, 2027: Mercury and Saturn, a 3 day, and the Ace of Swords.
// Usage: node docs/social/tiktok/tools/video-daily-jan-18.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-18", {
  date: "2027-01-18",
  title: "January 18",
  n: 18,
  body: {
    from: 0.08,
    to: 26.34,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 4.22,
      number: 6.59,
      four: 7.76,
      build: 8.55,
      slowly: 9.44,
      card: 10.4,
      name: 11.6,
      hand: 12.9,
      beginning: 16.2,
      start: 18.01,
      write: 20.64,
      get: 22.88,
      atlas: 24.32,
      tell: 25.56,
    },
  },
  chart: {
    event: "mercury 60 saturn",
    bodies: ["mercury", "saturn"],
    sign: 0,
    when: "This afternoon\u2026",
    title: "Mercury and Saturn",
    sub: "a friendly angle",
    line: ["A good day", "for a serious talk"],
    angle: 60,
  },
  number: ["Three likes", "to talk"],
  card: {
    name: "Ace of Swords",
    line: "Saying things clearly",
  },
  advice: ["Say what you mean", "In one plain sentence"],
});
