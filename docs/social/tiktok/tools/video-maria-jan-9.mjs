// María's daily post for January 9, 2027, in Spanish: the Moon and Saturn, a 3 day, and the Three of Pentacles.
// Usage: node docs/social/tiktok/tools/video-maria-jan-9.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-9",
  {
    date: "2027-01-09",
    title: "9 de enero",
    n: 9,
    body: {
      from: 0.04,
      to: 27.14,
      marks: {
        chart: 0.04,
        meets: 1.9,
        sign: 2.25,
        plan: 5.85,
        number: 7.98,
        four: 9.15,
        build: 10.7,
        slowly: 11.1,
        card: 12.2,
        name: 13.15,
        hand: 14.3,
        beginning: 17.95,
        start: 19.85,
        write: 22.0,
        get: 23.4,
        atlas: 24.9,
        tell: 26.1,
      },
    },
    chart: {
      event: "moon 60 saturn",
      bodies: ["moon", "saturn"],
      sign: 10,
      angle: 60,
      when: "Hoy en la mañana…",
      title: "La Luna y Saturno",
      sub: "un ángulo amable",
      line: ["Buen día para", "sacar pendientes"],
    },
    number: ["Un día para", "crear cosas"],
    card: { name: "Tres de Oros", line: "No lo hace solo" },
    advice: ["¿Qué se te atoró?", "Pídele ayuda a alguien"],
  },
  MARIA,
);
