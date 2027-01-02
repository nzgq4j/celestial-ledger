// María's daily post for January 4, 2027, in Spanish:
// the Moon and Saturn, a 7 day, and the Eight of Pentacles. Spanish only: Daisy has no daily for this date.
// Usage: node docs/social/tiktok/tools/video-maria-jan-4.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-4",
  {
    date: "2027-01-04",
    title: "4 de enero",
    n: 4,
    body: {
      from: 0.04,
      to: 27.72,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.35,
        plan: 5.96,
        number: 8.08,
        four: 9.2,
        build: 10.78,
        slowly: 11.55,
        card: 12.96,
        name: 13.85,
        hand: 15.1,
        beginning: 17.35,
        start: 19.25,
        write: 22.1,
        get: 23.88,
        atlas: 25.25,
        tell: 26.5,
      },
    },
    chart: {
      event: "moon 120 saturn",
      bodies: ["moon", "saturn"],
      sign: 8,
      angle: 120,
      when: "Hoy en la mañana\u2026",
      title: "La Luna y Saturno",
      sub: "un ángulo muy bueno",
      line: ["Buen día para", "concentrarte"],
    },
    number: ["Fíjate bien", "en las cosas"],
    card: { name: "Ocho de Oros", line: "El mismo cuidado" },
    advice: ["Elige una sola cosa", "Practica diez minutos"],
  },
  MARIA,
);
