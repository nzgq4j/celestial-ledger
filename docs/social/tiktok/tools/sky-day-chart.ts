// Real sky for the Day Chart video, from the app's engine (celestial-atlas/src/engine/ephemeris.ts):
// every body's longitude, the Ascendant and the Midheaven at noon in New York for 60 days from
// December 27, 2026; which bodies are retrograde on the first day; and noon that day in four cities.
// Usage (needs npm ci in celestial-atlas):
//   npx -y tsx docs/social/tiktok/tools/sky-day-chart.ts > docs/social/tiktok/posts/day-chart/sky.json
import {
  angles,
  longitude,
  speed,
  type BodyName,
} from "../../../../celestial-atlas/src/engine/ephemeris";

const BODIES: BodyName[] = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];
// name, latitude, longitude, noon there on December 27, 2026, in UTC
const CITIES: [string, number, number, string][] = [
  ["NEW YORK", 40.7143, -74.006, "17:00"],
  ["LONDON", 51.5085, -0.1257, "12:00"],
  ["TOKYO", 35.6895, 139.6917, "03:00"],
  ["SYDNEY", -33.8678, 151.2073, "01:00"],
];
const r = (n: number) => Math.round(n * 100) / 100;
const noon = (date: Date, lat: number, lon: number) => {
  const a = angles(date, lat, lon);
  return {
    lon: BODIES.map((b) => r(longitude(b, date))),
    asc: r(a.ascendant),
    mc: r(a.midheaven),
  };
};
const start = Date.parse("2026-12-27T17:00:00Z");
console.log(
  JSON.stringify({
    start: "2026-12-27T17:00:00Z",
    bodies: BODIES,
    days: Array.from({ length: 60 }, (_, k) =>
      noon(new Date(start + k * 86400000), CITIES[0][1], CITIES[0][2]),
    ),
    retro: BODIES.filter((b) => speed(b, new Date(start)) < 0),
    cities: CITIES.map(([name, lat, lon, at]) => ({
      name,
      ...noon(new Date(`2026-12-27T${at}:00Z`), lat, lon),
    })),
  }),
);
