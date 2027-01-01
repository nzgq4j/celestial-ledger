// The daily post for January 25, 2027: the Sun and Pluto, a 1 day, and The Magician.
// Usage: node docs/social/tiktok/tools/video-daily-jan-25.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-25", {
  date: "2027-01-25",
  title: "January 25",
  n: 25,
  body: {
    from: 0.08,
    to: 23.86,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 4.03,
      number: 6.72,
      four: 8,
      build: 8.98,
      slowly: 9.72,
      card: 11.31,
      name: 12.16,
      hand: 13.46,
      beginning: 14.08,
      start: 16.73,
      write: 18.48,
      get: 20.24,
      atlas: 21.88,
      tell: 23.12,
    },
  },
  chart: {
    event: "sun 0 pluto",
    bodies: ["pluto", "sun"],
    sign: 10,
    when: "Early this morning\u2026",
    title: "Sun and Pluto",
    sub: "in Aquarius",
    line: ["A good day", "to make a change"],
  },
  number: ["One likes", "to decide for itself"],
  card: {
    name: "The Magician",
    line: "Everything he needs",
  },
  advice: ["Start with what you have", "Even if you\u2019re not ready"],
});
