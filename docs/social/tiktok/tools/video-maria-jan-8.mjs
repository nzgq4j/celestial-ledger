// María's daily post for January 8, 2027, in Spanish: the Moon and Venus, a 2 day, and The High Priestess.
// Usage: node docs/social/tiktok/tools/video-maria-jan-8.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-8",
  {
    date: "2027-01-08",
    title: "8 de enero",
    n: 8,
    body: {
      from: 0.04,
      to: 26.88,
      marks: {
        chart: 0.04,
        meets: 1.9,
        sign: 2.25,
        plan: 5.1,
        number: 8.29,
        four: 9.35,
        build: 10.7,
        slowly: 11.1,
        card: 12.2,
        name: 13.1,
        hand: 14.43,
        beginning: 16.55,
        start: 18.6,
        write: 21.33,
        get: 23.23,
        atlas: 24.78,
        tell: 25.88,
      },
    },
    chart: {
      event: "moon 60 venus",
      bodies: ["venus", "moon"],
      sign: 10,
      angle: 60,
      when: "Hoy en la noche…",
      title: "La Luna y Venus",
      sub: "un ángulo amable",
      line: ["Buena noche para", "estar con alguien"],
    },
    number: ["Busca", "buena compañía"],
    card: { name: "La Sacerdotisa", line: "No dice ni una palabra" },
    advice: ["Haz una pregunta", "Y nada más escucha"],
  },
  MARIA,
);
