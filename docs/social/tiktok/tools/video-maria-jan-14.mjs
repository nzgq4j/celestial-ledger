// María's daily post for January 14, 2027, in Spanish: Mercury and Uranus, an 8 day, and the Eight of Wands.
// Usage: node docs/social/tiktok/tools/video-maria-jan-14.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-14",
  {
    date: "2027-01-14",
    title: "14 de enero",
    n: 14,
    body: {
      from: 0.04,
      to: 26.28,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.34,
        plan: 5.78,
        number: 8.28,
        four: 9.35,
        build: 10.6,
        slowly: 11.0,
        card: 12.24,
        name: 13.15,
        hand: 14.58,
        beginning: 16.0,
        start: 17.65,
        write: 20.0,
        get: 22.48,
        atlas: 23.94,
        tell: 25.02,
      },
    },
    chart: {
      event: "mercury 120 uranus",
      bodies: ["mercury", "uranus"],
      sign: 10,
      angle: 120,
      when: "Hoy en la madrugada…",
      title: "Mercurio y Urano",
      sub: "un ángulo muy bueno",
      line: ["Buen día para", "una idea nueva"],
    },
    number: ["Hoy se ven", "los resultados"],
    card: { name: "Ocho de Bastos", line: "Nada les estorba" },
    advice: ["Apunta tu idea", "Haz la primera parte hoy"],
  },
  MARIA,
);
