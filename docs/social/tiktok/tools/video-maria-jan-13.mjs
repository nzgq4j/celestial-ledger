// María's daily post for January 13, 2027, in Spanish: the Moon and Neptune, a 7 day, and The Star.
// Usage: node docs/social/tiktok/tools/video-maria-jan-13.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-13",
  {
    date: "2027-01-13",
    title: "13 de enero",
    n: 13,
    body: {
      from: 0.04,
      to: 27.6,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.34,
        plan: 4.95,
        number: 8.3,
        four: 9.4,
        build: 11.2,
        slowly: 11.5,
        card: 12.56,
        name: 13.5,
        hand: 14.6,
        beginning: 16.46,
        start: 18.8,
        write: 21.0,
        get: 23.74,
        atlas: 25.22,
        tell: 26.3,
      },
    },
    chart: {
      event: "moon 0 neptune",
      bodies: ["neptune", "moon"],
      sign: 0,
      when: "Hoy al anochecer…",
      title: "La Luna y Neptuno",
      sub: "en Aries",
      line: ["Deja volar", "la imaginación"],
    },
    number: ["Busca", "un rato de calma"],
    card: { name: "La Estrella", line: "Bajo un cielo de estrellas" },
    advice: ["Date diez minutos", "¿Qué te encantaría hacer?"],
  },
  MARIA,
);
