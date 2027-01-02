// María's daily post for January 3, 2027, in Spanish:
// the Moon and Venus, a 6 day, and The Hermit. Spanish only: Daisy has no daily for this date.
// Usage: node docs/social/tiktok/tools/video-maria-jan-3.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-3",
  {
    date: "2027-01-03",
    title: "3 de enero",
    n: 3,
    body: {
      from: 0.04,
      to: 27.46,
      marks: {
        chart: 0.04,
        meets: 1.7,
        sign: 2.75,
        plan: 6.25,
        number: 8.1,
        four: 9.2,
        build: 10.72,
        slowly: 11.05,
        card: 12.33,
        name: 13.25,
        hand: 14.25,
        beginning: 16.1,
        start: 19.72,
        write: 22.2,
        get: 23.85,
        atlas: 25.25,
        tell: 26.4,
      },
    },
    chart: {
      event: "moon 0 venus",
      bodies: ["moon", "venus"],
      sign: 7,
      when: "Hoy tempranito\u2026",
      title: "La Luna con Venus",
      sub: "en Escorpio",
      line: ["Buen día para", "ir con calma"],
    },
    number: ["Cuida", "a los demás"],
    card: { name: "El Ermitaño", line: "Un rato tranquilo" },
    advice: ["Aparta una hora para ti", "Haz algo que te guste"],
  },
  MARIA,
);
