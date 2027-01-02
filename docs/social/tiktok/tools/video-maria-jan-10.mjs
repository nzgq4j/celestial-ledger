// María's daily post for January 10, 2027, in Spanish: the Moon and Jupiter, a 4 day, and Temperance.
// Usage: node docs/social/tiktok/tools/video-maria-jan-10.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-10",
  {
    date: "2027-01-10",
    title: "10 de enero",
    n: 10,
    body: {
      from: 0.04,
      to: 26.06,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.3,
        plan: 5.7,
        number: 8.03,
        four: 9.1,
        build: 10.75,
        slowly: 11.35,
        card: 12.18,
        name: 13.1,
        hand: 14.35,
        beginning: 17.0,
        start: 19.0,
        write: 20.42,
        get: 22.25,
        atlas: 23.62,
        tell: 24.8,
      },
    },
    chart: {
      event: "moon 180 jupiter",
      bodies: ["jupiter", "moon"],
      sign: 10,
      angle: 180,
      when: "Hoy en la noche…",
      title: "La Luna y Júpiter",
      sub: "justo enfrente",
      line: ["Es fácil decirle", "que sí a todo"],
    },
    number: ["Ten listo", "un plan"],
    card: { name: "La Templanza", line: "No tira ni una gota" },
    advice: ["Revisa tu semana", "Quita una cosa"],
  },
  MARIA,
);
