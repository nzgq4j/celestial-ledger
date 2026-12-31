// The daily post for January 6, 2027: the Moon and Saturn, a 9 day, and the Two of Swords.
// Usage: node docs/social/tiktok/tools/video-daily-jan-6.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-6", {
  date: "2027-01-06",
  title: "January 6",
  n: 6,
  body: {
    from: 0.16,
    to: 27.12,
    marks: {
      chart: 0.16,
      meets: 2.75,
      sign: 3.15,
      plan: 5.84,
      number: 8.98,
      four: 10.08,
      build: 11.16,
      slowly: 11.8,
      card: 12.95,
      name: 14.08,
      hand: 15.5,
      beginning: 17.84,
      start: 19.84,
      write: 22.04,
      get: 23.95,
      atlas: 25.16,
      tell: 26.36,
    },
  },
  chart: {
    event: "moon 90 saturn",
    bodies: ["moon", "saturn"],
    sign: 9,
    angle: 90,
    when: "Later tonight\u2026",
    title: "Moon and Saturn",
    sub: "a tense angle",
    line: ["If it feels heavy", "go easy on yourself"],
  },
  number: ["Nine likes", "to finish things"],
  card: { name: "Two of Swords", line: "Not choosing either one" },
  advice: ["Name the decision", "No need to decide today"],
});
