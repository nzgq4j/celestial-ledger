// The daily post for January 20, 2027: the Sun enters Aquarius, a 5 day, and the Three of Cups.
// Usage: node docs/social/tiktok/tools/video-daily-jan-20.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-20", {
  date: "2027-01-20",
  title: "January 20",
  n: 20,
  body: {
    from: 0.08,
    to: 25.54,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 6.04,
      number: 7.92,
      four: 9.12,
      build: 10.11,
      slowly: 11.04,
      card: 12.6,
      name: 13.76,
      hand: 14.7,
      beginning: 15.0,
      start: 17.69,
      write: 20.0,
      get: 21.76,
      atlas: 23.4,
      tell: 24.72,
    },
  },
  chart: {
    event: "sun enters Aquarius",
    bodies: ["sun"],
    sign: 10,
    when: "Early this morning\u2026",
    title: "The Sun",
    sub: "moves into Aquarius",
    line: ["Happy birthday", "Aquarius"],
  },
  number: ["Five likes", "to get out"],
  card: {
    name: "Three of Cups",
    line: "Three friends dancing",
  },
  advice: ["Message a friend", "Agree on a day"],
});
