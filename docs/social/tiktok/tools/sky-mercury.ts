// Mercury's retrogrades in a year and its path around the first of them, from the app's engine.
// Longitudes and stations come from celestial-atlas/src/engine; latitude, which the app does not use,
// comes from astronomy-engine, the library beneath it.
// Usage (needs npm ci in celestial-atlas):
//   npx -y tsx docs/social/tiktok/tools/sky-mercury.ts 2027 > docs/social/tiktok/posts/daisy-mercury-rules/mercury.json
import * as Astro from "../../../../celestial-atlas/node_modules/astronomy-engine";
import {
  longitude,
  speed,
} from "../../../../celestial-atlas/src/engine/ephemeris";

const DAY = 864e5,
  year = Number(process.argv[2]);
const v = (t: number) => speed("mercury", new Date(t));
const r = (n: number) => Math.round(n * 1000) / 1000;
function stations(y: number) {
  const out: { t: number; retro: boolean }[] = [];
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 1, 15); t += DAY)
    if (Math.sign(v(t)) !== Math.sign(v(t + DAY))) {
      let a = t,
        b = t + DAY;
      for (let k = 0; k < 30; k++) {
        const m = (a + b) / 2;
        if (Math.sign(v(a)) === Math.sign(v(m))) a = m;
        else b = m;
      }
      out.push({ t: a, retro: v(b + 3600e3) < 0 });
    }
  return out;
}
const spans = (y: number) => {
  const s = stations(y);
  return s
    .map((x, i) => [x, s[i + 1]])
    .filter(([a, b]) => a.retro && b && new Date(a.t).getUTCFullYear() === y)
    .map(([a, b]) => ({
      from: new Date(a.t).toISOString(),
      to: new Date(b.t).toISOString(),
      days: r((b.t - a.t) / DAY),
      a: r(
        (a.t - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)),
      ),
      b: r(
        (b.t - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)),
      ),
    }));
};
const retrogrades = spans(year);
const from = Date.parse(retrogrades[0].from) - 22 * DAY,
  to = Date.parse(retrogrades[0].to) + 22 * DAY;
const path = [];
for (let t = from; t <= to; t += DAY / 2) {
  const at = new Date(t);
  path.push({
    lon: r(longitude("mercury", at)),
    lat: r(Astro.Ecliptic(Astro.GeoVector(Astro.Body.Mercury, at, true)).elat),
    retro: v(t) < 0,
  });
}
const many = Array.from({ length: 20 }, (_, k) => spans(year - 10 + k));
const days = many.flat().map((s) => s.days);
console.log(
  JSON.stringify({
    year,
    retrogrades,
    twentyYears: {
      perYear: r(many.flat().length / 20),
      fewest: Math.min(...many.map((m) => m.length)),
      most: Math.max(...many.map((m) => m.length)),
      shortestDays: Math.min(...days),
      longestDays: Math.max(...days),
    },
    path,
  }),
);
