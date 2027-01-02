// María's daily post for January 7, 2027, in Spanish: the New Moon, a 1 day, and The Sun.
// Usage: node docs/social/tiktok/tools/video-maria-jan-7.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-7",
  {
    date: "2027-01-07",
    title: "7 de enero",
    n: 7,
    body: {
      from: 0.04,
      to: 28.24,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.62,
        plan: 5.45,
        number: 7.72,
        four: 8.85,
        build: 10.2,
        slowly: 10.5,
        card: 11.48,
        name: 12.45,
        hand: 13.35,
        beginning: 17.6,
        start: 19.95,
        write: 22.7,
        get: 24.52,
        atlas: 26.06,
        tell: 27.22,
      },
    },
    chart: {
      event: "sun 0 moon",
      bodies: ["sun", "moon"],
      sign: 9,
      when: "Hoy en la tarde…",
      title: "Luna nueva",
      sub: "en Capricornio",
      line: ["Buen día para", "empezar de nuevo"],
    },
    number: ["Hoy te toca", "ir primero"],
    card: { name: "El Sol", line: "La carta más feliz" },
    advice: ["¿Qué te salió bien?", "Haz un poquito más"],
  },
  MARIA,
);
