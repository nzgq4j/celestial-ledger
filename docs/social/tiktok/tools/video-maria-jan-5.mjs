// María's daily post for January 5, 2027, in Spanish:
// the same day as video-daily-jan-5.mjs.
// Usage: node docs/social/tiktok/tools/video-maria-jan-5.mjs [--still seconds,seconds dir]
import { dailyVideo } from "./lib/daily.mjs";
import { MARIA } from "./lib/maria.mjs";

await dailyVideo(
  "maria-jan-5",
  {
    date: "2027-01-05",
    title: "5 de enero",
    n: 5,
    body: {
      from: 0.04,
      to: 26.52,
      marks: {
        chart: 0.04,
        meets: 1.95,
        sign: 2.35,
        plan: 5.98,
        number: 8.37,
        four: 9.45,
        build: 10.85,
        slowly: 11.3,
        card: 12.42,
        name: 13.2,
        hand: 14.53,
        beginning: 17.65,
        start: 18.95,
        write: 21.42,
        get: 22.8,
        atlas: 24.2,
        tell: 25.45,
      },
    },
    chart: {
      event: "moon 120 jupiter",
      bodies: ["jupiter", "moon"],
      sign: 8,
      angle: 120,
      when: "Hoy en la noche\u2026",
      title: "La Luna y Júpiter",
      sub: "un ángulo muy bueno",
      line: ["Buena noche para", "relajarte un poco"],
    },
    number: ["Un día para", "ver resultados"],
    card: { name: "La Fuerza", line: "Lo hace con cariño" },
    advice: ["Deja de forzar algo", "Suéltalo por un día"],
  },
  MARIA,
);
