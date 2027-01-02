// María's daily post for January 6, 2027, in Spanish: the Moon and Saturn, a 9 day, and the Two of Swords.
// Usage: node docs/social/tiktok/tools/video-maria-jan-6.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-6",
  {
    date: "2027-01-06",
    title: "6 de enero",
    n: 6,
    body: {
      from: 0.04,
      to: 28.82,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.3,
        plan: 5.9,
        number: 9.06,
        four: 10.15,
        build: 11.65,
        slowly: 12.1,
        card: 13.56,
        name: 14.5,
        hand: 15.82,
        beginning: 18.95,
        start: 20.55,
        write: 23.65,
        get: 25.1,
        atlas: 26.6,
        tell: 27.8,
      },
    },
    chart: {
      event: "moon 90 saturn",
      bodies: ["moon", "saturn"],
      sign: 9,
      angle: 90,
      when: "Hoy en la noche…",
      title: "La Luna y Saturno",
      sub: "un ángulo tenso",
      line: ["Si se siente pesado", "no te exijas de más"],
    },
    number: ["Termina", "lo que empezaste"],
    card: { name: "Dos de Espadas", line: "No escoge ninguna" },
    advice: ["Nombra esa decisión", "No hay prisa"],
  },
  MARIA,
);
