// María's daily post for January 2, 2027, in Spanish: the same day as video-daily-jan-2.mjs.
// Usage: node docs/social/tiktok/tools/video-maria-jan-2.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-2",
  {
    date: "2027-01-02",
    title: "2 de enero",
    n: 2,
    body: {
      from: 0.04,
      to: 28.92,
      marks: {
        chart: 0.04,
        meets: 2.45,
        sign: 2.8,
        plan: 7.28,
        number: 9.24,
        four: 10.45,
        build: 12.2,
        slowly: 12.78,
        card: 13.45,
        name: 14.55,
        hand: 15.7,
        beginning: 18.1,
        start: 19.75,
        write: 23.15,
        get: 25.25,
        atlas: 26.75,
        tell: 27.9,
      },
    },
    chart: {
      event: "moon 60 mercury",
      bodies: ["moon", "mercury"],
      sign: 7,
      angle: 60,
      when: "Hoy en la madrugada\u2026",
      title: "La Luna y Mercurio",
      sub: "un ángulo amable",
      line: ["Buen día para", "buscar a alguien"],
    },
    number: ["Prueba algo", "nuevo"],
    card: { name: "Seis de Copas", line: "Nada más por cariño" },
    advice: ["Piensa en una persona", "Mándale un mensaje"],
  },
  MARIA,
);
