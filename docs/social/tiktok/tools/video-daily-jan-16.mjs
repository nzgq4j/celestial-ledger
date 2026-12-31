// The daily post for January 16, 2027: Venus and Mars, a 1 day, and the Two of Cups.
// Usage: node docs/social/tiktok/tools/video-daily-jan-16.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-16", {
  date: "2027-01-16",
  title: "January 16",
  n: 16,
  body: {
    from: 0.08,
    to: 24.5,
    marks: {
      chart: 0.08,
      meets: 2.3,
      sign: 2.65,
      plan: 5.55,
      number: 7.68,
      four: 9.08,
      build: 9.78,
      slowly: 10.64,
      card: 11.87,
      name: 12.96,
      hand: 14.26,
      beginning: 15.76,
      start: 17.77,
      write: 19.44,
      get: 20.96,
      atlas: 22.52,
      tell: 23.68,
    },
  },
  chart: {
    event: "venus 90 mars",
    bodies: ["mars", "venus"],
    sign: 0,
    when: "This afternoon\u2026",
    title: "Venus and Mars",
    sub: "a tense angle",
    line: ["You might want", "different things"],
    angle: 90,
  },
  number: ["One likes", "its own way"],
  card: {
    name: "Two of Cups",
    line: "Each holds out a cup",
  },
  advice: ["Before you tell them", "Ask what they\u2019d like"],
});
