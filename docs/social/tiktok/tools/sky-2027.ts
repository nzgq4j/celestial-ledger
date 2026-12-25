// The 2027 sky from the app's engine (celestial-atlas/src/engine/ephemeris.ts, astronomy-engine):
// planet positions on January 1, sign changes, retrograde and direct stations, New and Full Moons
// and eclipses, in UTC, plus outer-planet signs on July 1 of 2019 to 2026 ("before"). Facts in the
// 2027 sign videos are read from its output, never typed in.
// Usage (needs npm ci in celestial-atlas):
//   npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
import {
  longitude,
  speed,
  normalize,
  ENGINE_NAME,
  ENGINE_VERSION,
  type BodyName,
} from "../../../../celestial-atlas/src/engine/ephemeris";
import {
  SearchGlobalSolarEclipse,
  NextGlobalSolarEclipse,
  SearchLunarEclipse,
  NextLunarEclipse,
  SearchMoonPhase,
} from "../../../../celestial-atlas/node_modules/astronomy-engine";
const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];
const sign = (l: number) => SIGNS[Math.floor(normalize(l) / 30)];
const fmt = (l: number) => {
  const n = normalize(l);
  const d = Math.floor(n % 30);
  const m = Math.floor((n % 1) * 60);
  return `${d}°${String(m).padStart(2, "0")}' ${sign(n)}`;
};
const iso = (d: Date) =>
  d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
const START = Date.UTC(2027, 0, 1),
  END = Date.UTC(2028, 0, 1),
  H = 3600e3;
const bodies: BodyName[] = [
  "sun",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];
const out: any = {
  engine: `${ENGINE_NAME} ${ENGINE_VERSION}`,
  zodiac: "tropical",
  method:
    "geocentric apparent ecliptic longitude of date (celestial-atlas/src/engine/ephemeris.ts)",
};
out.jan1 = Object.fromEntries(
  bodies.map((b) => [
    b,
    fmt(longitude(b, new Date(START))) +
      (speed(b, new Date(START)) < 0 ? " Rx" : ""),
  ]),
);
// bisection refine
const refine = (f: (t: number) => number, a: number, b: number) => {
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    Math.sign(f(m)) === Math.sign(f(a)) ? (a = m) : (b = m);
  }
  return new Date((a + b) / 2);
};
out.ingresses = [];
out.stations = [];
for (const b of bodies) {
  const step =
    b === "sun" || b === "mercury" || b === "venus" || b === "mars"
      ? 6 * H
      : 24 * H;
  let pt = START,
    pl = longitude(b, new Date(pt)),
    ps = speed(b, new Date(pt));
  for (let t = START + step; t <= END; t += step) {
    const l = longitude(b, new Date(t)),
      s = speed(b, new Date(t));
    if (Math.floor(normalize(l) / 30) !== Math.floor(normalize(pl) / 30)) {
      const from = Math.floor(normalize(pl) / 30),
        to = Math.floor(normalize(l) / 30);
      const boundary = (s >= 0 ? to : from) * 30; // degree being crossed
      const d = refine(
        (x) => ((longitude(b, new Date(x)) - boundary + 540) % 360) - 180,
        pt,
        t,
      );
      out.ingresses.push({
        body: b,
        date: iso(d),
        from: SIGNS[from],
        to: SIGNS[to],
        retrograde: s < 0,
      });
    }
    if (b !== "sun" && Math.sign(s) !== Math.sign(ps)) {
      const d = refine((x) => speed(b, new Date(x)), pt, t);
      out.stations.push({
        body: b,
        date: iso(d),
        turns: s < 0 ? "retrograde" : "direct",
        at: fmt(longitude(b, d)),
      });
    }
    pt = t;
    pl = l;
    ps = s;
  }
}
out.before = {};
for (let y = 2019; y <= 2026; y++) {
  const d = new Date(Date.UTC(y, 6, 1));
  out.before[`${y}-07-01`] = Object.fromEntries(
    (["jupiter", "saturn", "uranus", "neptune", "pluto"] as BodyName[]).map(
      (b) => [b, fmt(longitude(b, d))],
    ),
  );
}
out.lunations = [];
for (const [phase, name] of [
  [0, "New Moon"],
  [180, "Full Moon"],
] as const) {
  let t = SearchMoonPhase(phase, new Date(START - 86400e3), 40);
  while (t && t.date.getTime() < END) {
    if (t.date.getTime() >= START)
      out.lunations.push({
        type: name,
        date: iso(t.date),
        moon: fmt(longitude("moon", t.date)),
      });
    t = SearchMoonPhase(phase, t.AddDays(1), 40);
  }
}
out.lunations.sort((a: any, b: any) => a.date.localeCompare(b.date));
out.eclipses = [];
let se = SearchGlobalSolarEclipse(new Date(START));
while (se.peak.date.getTime() < END) {
  out.eclipses.push({
    type: `solar (${se.kind})`,
    date: iso(se.peak.date),
    sun: fmt(longitude("sun", se.peak.date)),
  });
  se = NextGlobalSolarEclipse(se.peak);
}
let le = SearchLunarEclipse(new Date(START));
while (le.peak.date.getTime() < END) {
  out.eclipses.push({
    type: `lunar (${le.kind})`,
    date: iso(le.peak.date),
    moon: fmt(longitude("moon", le.peak.date)),
  });
  le = NextLunarEclipse(le.peak);
}
out.eclipses.sort((a: any, b: any) => a.date.localeCompare(b.date));
console.log(JSON.stringify(out, null, 1));
