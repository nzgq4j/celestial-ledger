import "server-only";
import { horoscope, sky } from "@/celestial-atlas/src/engine/atlas";
import { fill } from "@/celestial-atlas/src/i18n/strings";
import {
  CONSTELLATIONS,
  SIGN_GLYPHS,
  SIGN_SLUGS,
  type SignSlug,
} from "@/celestial-atlas/src/ui/signArt";
import {
  CONTENT,
  STRINGS,
  noonOf,
  shareLocale,
  type ShareLocale,
} from "./app-content";
import type { TextBlock } from "./og-blocks";

// A shared horoscope link (/horoscope?sign=…&period=daily|weekly&d=…&m=…&lang=…) turned into
// the reading its preview card shows, made by the app's own engine and text: the same overview,
// areas, ratings and Star Number as the card drawn on the device. `m` is the Moon's sign when
// the reading was shared (the daily overview mentions it); links without it use the Moon at noon.

export interface HoroscopeCardQuery {
  sign?: string | null;
  period?: string | null;
  d?: string | null;
  m?: string | null;
  lang?: string | null;
}

export interface HoroscopeCardContent {
  locale: ShareLocale;
  slug: SignSlug;
  period: "daily" | "weekly";
  name: string;
  glyph: string;
  /** "Daily horoscope". */
  kind: string;
  /** "Tuesday, December 15" or "Week of December 14". */
  date: string;
  /** The reading, as on the device card. */
  blocks: TextBlock[];
  title: string;
  text: string;
  /** A one-line description for the link preview. */
  description: string;
  read: string;
  openApp: string;
}

export function horoscopeCardContent(
  q: HoroscopeCardQuery,
): HoroscopeCardContent | null {
  const locale = shareLocale(q.lang);
  const t = STRINGS[locale].shareHoroscope;
  const s = STRINGS[locale].stars;
  const idx = SIGN_SLUGS.indexOf(q.sign as SignSlug);
  if (idx < 0) return null;
  if (q.period !== "daily" && q.period !== "weekly") return null;
  const at = noonOf(q.d);
  if (!at) return null;
  const moon =
    q.m != null && /^(\d|1[01])$/.test(q.m) ? +q.m : sky(at).moon.signIdx;
  const h = horoscope(idx, q.period, at, moon, CONTENT[locale]);
  const ratings: Record<string, string> = {
    Love: s.ratingLove,
    Work: s.ratingWork,
    Energy: s.ratingEnergy,
  };
  const footer = [
    ...h.ratings.map((r) => `${ratings[r.label] ?? r.label} ${r.value}/5`),
    `${s.starNumber} ${h.starNumber}`,
  ].join(" · ");
  const blocks: TextBlock[] = [
    { kind: "text", text: h.overview },
    ...(h.extra ? [{ kind: "gold" as const, text: h.extra }] : []),
    { kind: "label", text: s.love },
    { kind: "text", text: h.love },
    { kind: "label", text: s.workMoney },
    { kind: "text", text: h.work },
    { kind: "label", text: s.wellbeing },
    { kind: "text", text: h.well },
    { kind: "gold", text: footer },
  ];
  const name = h.sign.name;
  return {
    locale,
    slug: SIGN_SLUGS[idx],
    period: q.period,
    name,
    glyph: SIGN_GLYPHS[idx],
    kind: q.period === "daily" ? t.daily : t.weekly,
    date: h.label,
    blocks,
    title: fill(t.title, { sign: name }),
    text: fill(q.period === "daily" ? t.textDaily : t.textWeekly, {
      sign: name,
    }),
    description: h.overview,
    read: fill(t.read, { sign: name }),
    openApp: t.openApp,
  };
}

/** The sign's constellation as an SVG drawing of w × h pixels (the figure is 100 × 82). */
export function constellationSvg(slug: SignSlug, w: number, h: number): string {
  const { points, edges } = CONSTELLATIONS[slug];
  const lines = edges
    .map(
      ([a, b]) =>
        `<line x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" stroke="#ffc966" stroke-width="0.58" stroke-linecap="round" opacity="0.96"/>`,
    )
    .join("");
  const stars = points
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.2 : 1.7}" fill="#fff7df"/><circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 4.8 : 3.9}" fill="none" stroke="#b9a6ff" stroke-width="0.36" opacity="0.72"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 90" width="${w}" height="${h}">${lines}${stars}</svg>`;
}

export function horoscopeImagePath(
  q: HoroscopeCardQuery,
  format?: "portrait",
): string {
  const p = new URLSearchParams();
  for (const k of ["sign", "period", "d", "m", "lang"] as const)
    if (q[k]) p.set(k, q[k]!);
  if (format) p.set("format", format);
  return `/api/og/horoscope?${p.toString()}`;
}
