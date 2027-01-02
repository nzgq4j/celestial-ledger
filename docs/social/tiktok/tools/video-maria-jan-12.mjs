// María's daily post for January 12, 2027, in Spanish: the Moon and Mars, a 6 day, and the Six of Pentacles.
// Usage: node docs/social/tiktok/tools/video-maria-jan-12.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-12",
  {
    date: "2027-01-12",
    title: "12 de enero",
    n: 12,
    body: {
      from: 0.04,
      to: 26.5,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.3,
        plan: 5.1,
        number: 8.42,
        four: 9.5,
        build: 11.1,
        slowly: 11.45,
        card: 12.24,
        name: 13.2,
        hand: 14.54,
        beginning: 16.2,
        start: 17.85,
        write: 21.0,
        get: 22.66,
        atlas: 24.1,
        tell: 25.3,
      },
    },
    chart: {
      event: "moon 180 mars",
      bodies: ["mars", "moon"],
      sign: 11,
      angle: 180,
      when: "Hoy en la madrugada…",
      title: "La Luna y Marte",
      sub: "justo enfrente",
      line: ["Tal vez no te puedas", "estar en paz"],
    },
    number: ["Un día para", "ayudar"],
    card: { name: "Seis de Oros", line: "Las está regalando" },
    advice: ["Haz un favor", "No esperes a que lo pidan"],
  },
  MARIA,
);
