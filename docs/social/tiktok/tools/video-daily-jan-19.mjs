// The daily post for January 19, 2027: the Moon and Jupiter, a 4 day, and the Two of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-19.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-19", {
  date: "2027-01-19",
  title: "January 19",
  n: 19,
  body: {
    from: 0.08,
    to: 25.78,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 5.42,
      number: 7.6,
      four: 8.8,
      build: 9.59,
      slowly: 10.56,
      card: 11.97,
      name: 13.12,
      hand: 14.34,
      beginning: 14.64,
      start: 17.77,
      write: 20.08,
      get: 22.04,
      atlas: 23.52,
      tell: 24.96,
    },
  },
  chart: {
    event: "moon 60 jupiter",
    bodies: ["moon", "jupiter"],
    sign: 0,
    when: "This evening\u2026",
    title: "Moon and Jupiter",
    sub: "a friendly angle",
    line: ["A good night", "to dream up a trip"],
    angle: 60,
  },
  number: ["Four likes", "to know the details"],
  card: {
    name: "Two of Wands",
    line: "Looking out at the sea",
  },
  advice: ["Where would you go?", "Look up what it costs"],
});
