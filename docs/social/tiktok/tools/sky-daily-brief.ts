// Real sky for a Daisy daily chart brief, from the app's engine (celestial-atlas/src/engine): positions
// at noon in New York with the Ascendant, every body's place at each hour of the day, aspects at noon, and the exact times
// of the day's aspects and sign changes.
// Usage (needs npm ci in celestial-atlas):
//   npx -y tsx docs/social/tiktok/tools/sky-daily-brief.ts 2027-01-03 > docs/social/tiktok/posts/daisy-jan-3/sky.json
import {
  findAspects,
  place,
  sky,
} from "../../../../celestial-atlas/src/engine/atlas";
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
const date = process.argv[2];
const ZONE = "America/New_York",
  LAT = 40.7143,
  LON = -74.006;
const local = (t: number) =>
  new Date(t).toLocaleString("en-US", {
    timeZone: ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  });
// Noon in New York, whatever the season's offset.
const noon = [16, 17]
  .map((h) => Date.parse(`${date}T${h}:00:00Z`))
  .find((t) => local(t).includes("12:00"))!;
const day0 = noon - 12 * 3600e3;
const lon = (b: BodyName, t: number) => longitude(b, new Date(t));
const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
const solve = (f: (t: number) => number, a: number, b: number) => {
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2;
    if (Math.sign(f(a)) === Math.sign(f(m))) a = m;
    else b = m;
  }
  return (a + b) / 2;
};
const events: { at: string; t: number; what: string }[] = [];
const scan = (what: string, f: (t: number) => number) => {
  for (let h = 0; h < 24; h++) {
    const a = day0 + h * 3600e3,
      b = a + 3600e3;
    if (Math.sign(f(a)) !== Math.sign(f(b)) && Math.abs(f(a)) < 5) {
      const t = solve(f, a, b);
      events.push({ at: local(t), t: (t - day0) / 3600e3, what });
    }
  }
};
for (const [i, a] of BODIES.entries()) {
  for (let s = 0; s < 12; s++)
    scan(`${a} enters ${place(s * 30).sign.name}`, (t) =>
      wrap(lon(a, t) - s * 30),
    );
  for (const b of BODIES.slice(i + 1))
    for (const angle of [0, 60, 90, 120, 180, 240, 270, 300])
      scan(`${a} ${angle > 180 ? 360 - angle : angle} ${b}`, (t) =>
        wrap(lon(a, t) - lon(b, t) - angle),
      );
}
const at = new Date(noon);
const r = (n: number) => Math.round(n * 100) / 100;
const s = sky(at);
const bodies = BODIES.map((key) => ({
  key,
  name: key,
  ...place(lon(key, noon)),
}));
console.log(
  JSON.stringify(
    {
      date,
      noonUtc: at.toISOString(),
      place: "New York",
      bodies: bodies.map((b) => ({
        key: b.key,
        lon: r(b.lon),
        sign: b.sign.name,
        deg: b.deg,
        min: b.min,
        retro: speed(b.key, at) < 0,
      })),
      asc: r(angles(at, LAT, LON).ascendant),
      // the Ascendant every ten minutes from midnight to midnight
      ascByTen: Array.from({ length: 145 }, (_, i) =>
        r(angles(new Date(day0 + i * 600e3), LAT, LON).ascendant),
      ),
      byHour: Array.from({ length: 25 }, (_, h) =>
        BODIES.map((b) => r(lon(b, day0 + h * 3600e3))),
      ),
      phase: s.phase,
      lit: Math.round(s.illum * 100),
      aspects: findAspects(bodies as never, "brief").map((a) => ({
        a: a.a,
        b: a.b,
        kind: a.def.name,
        orb: r(a.orb),
      })),
      events: events.sort((a, b) => a.t - b.t),
    },
    null,
    1,
  ),
);
