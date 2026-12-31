// The daily post for January 1, 2027: the Sun meets Mercury, a 4 day, and the Ace of Wands.
// Usage: node docs/social/tiktok/tools/video-daily-jan-1.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";

await dailyVideo("daily-jan-1", {
  date: "2027-01-01",
  title: "January 1",
  n: 1,
  chart: {
    event: "sun 0 mercury",
    bodies: ["sun", "mercury"],
    sign: 9,
    when: "Just after noon\u2026",
    title: "Sun meets Mercury",
    sub: "in Capricorn",
    line: ["A good day", "to make a plan"],
  },
  number: ["Build things", "slowly"],
  card: { name: "Ace of Wands", line: "A small beginning" },
  advice: ["Start one thing today", "Write down the first step"],
});
