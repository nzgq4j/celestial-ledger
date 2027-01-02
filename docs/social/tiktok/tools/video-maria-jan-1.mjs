// María's daily post for January 1, 2027, in Spanish: the same day as video-daily-jan-1.mjs.
// Usage: node docs/social/tiktok/tools/video-maria-jan-1.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-1",
  {
    date: "2027-01-01",
    title: "1 de enero",
    n: 1,
    body: {
      from: 0.04,
      to: 29.6,
      marks: {
        chart: 0.04,
        meets: 3.7,
        sign: 4.95,
        plan: 8.02,
        number: 10.12,
        four: 11.3,
        build: 13.0,
        slowly: 13.75,
        card: 14.86,
        name: 15.98,
        hand: 17.2,
        beginning: 19.8,
        start: 22.1,
        write: 24.5,
        get: 25.93,
        atlas: 27.38,
        tell: 28.5,
      },
    },
    chart: {
      event: "sun 0 mercury",
      bodies: ["sun", "mercury"],
      sign: 9,
      when: "Poco después de las once\u2026",
      title: "El Sol con Mercurio",
      sub: "en Capricornio",
      line: ["Buen día para", "armar ese plan"],
    },
    number: ["Construye", "con calma"],
    card: { name: "As de Bastos", line: "Un comienzo pequeño" },
    advice: ["Empieza una sola cosa", "Anota el primer paso"],
  },
  MARIA,
);
