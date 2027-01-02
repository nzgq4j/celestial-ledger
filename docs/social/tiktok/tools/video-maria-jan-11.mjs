// María's daily post for January 11, 2027, in Spanish: the Moon and Uranus, a 5 day, and The Fool.
// Usage: node docs/social/tiktok/tools/video-maria-jan-11.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-11",
  {
    date: "2027-01-11",
    title: "11 de enero",
    n: 11,
    body: {
      from: 0.04,
      to: 25.16,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.44,
        plan: 5.82,
        number: 8.22,
        four: 9.38,
        build: 10.9,
        slowly: 11.35,
        card: 12.3,
        name: 13.2,
        hand: 14.05,
        beginning: 15.3,
        start: 17.05,
        write: 19.2,
        get: 21.48,
        atlas: 22.94,
        tell: 24.06,
      },
    },
    chart: {
      event: "moon 90 uranus",
      bodies: ["moon", "uranus"],
      sign: 11,
      angle: 90,
      when: "Hoy en la mañana…",
      title: "La Luna y Urano",
      sub: "un ángulo tenso",
      line: ["Deja un huequito", "en tus planes"],
    },
    number: ["Un día para", "hacer cambios"],
    card: { name: "El Loco", line: "Una bolsita y un perro" },
    advice: ["Haz algo diferente", "Vete por otro camino"],
  },
  MARIA,
);
