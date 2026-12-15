import "server-only";
import { fill, en } from "@/celestial-atlas/src/i18n/strings";
import { es } from "@/celestial-atlas/src/i18n/strings.es";
import { fr } from "@/celestial-atlas/src/i18n/strings.fr";
import { de } from "@/celestial-atlas/src/i18n/strings.de";
import {
  CONSTELLATIONS,
  SIGN_GLYPHS,
  SIGN_NAMES,
  SIGN_SLUGS,
  WEEK_OF,
  type SignSlug,
} from "@/celestial-atlas/src/ui/signArt";

// A shared horoscope link (/horoscope?sign=…&period=daily|weekly&d=…&lang=…) turned into
// what its preview card shows: the sign, period and date, and an invitation to read it.
// The reading itself is drawn on the device card; the server does not run the app's engine.

const TABLES = { en, es, fr, de } as const;
type Locale = keyof typeof TABLES;
const isLocale = (v: unknown): v is Locale =>
  typeof v === "string" && v in TABLES;

export interface HoroscopeCardQuery {
  sign?: string | null;
  period?: string | null;
  d?: string | null;
  lang?: string | null;
}

export interface HoroscopeCardContent {
  locale: Locale;
  slug: SignSlug;
  period: "daily" | "weekly";
  name: string;
  glyph: string;
  /** "Daily horoscope". */
  kind: string;
  /** "Tuesday, December 15" or "Week of December 14". */
  date: string;
  title: string;
  text: string;
  read: string;
  openApp: string;
}

export function horoscopeCardContent(
  q: HoroscopeCardQuery,
): HoroscopeCardContent | null {
  const locale: Locale = isLocale(q.lang) ? q.lang : "en";
  const t = TABLES[locale].shareHoroscope;
  const idx = SIGN_SLUGS.indexOf(q.sign as SignSlug);
  if (idx < 0) return null;
  if (q.period !== "daily" && q.period !== "weekly") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(q.d ?? "")) return null;
  const at = new Date(`${q.d}T12:00:00Z`);
  if (Number.isNaN(at.getTime())) return null;
  const name = SIGN_NAMES[locale][idx];
  const date =
    q.period === "daily"
      ? at.toLocaleDateString(locale, {
          weekday: "long",
          month: "long",
          day: "numeric",
          timeZone: "UTC",
        })
      : fill(WEEK_OF[locale], {
          date: at.toLocaleDateString(locale, {
            month: "long",
            day: "numeric",
            timeZone: "UTC",
          }),
        });
  return {
    locale,
    slug: SIGN_SLUGS[idx],
    period: q.period,
    name,
    glyph: SIGN_GLYPHS[idx],
    kind: q.period === "daily" ? t.daily : t.weekly,
    date,
    title: fill(t.title, { sign: name }),
    text: fill(q.period === "daily" ? t.textDaily : t.textWeekly, {
      sign: name,
    }),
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
        `<line x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}" stroke="#d4ac56" stroke-width="0.58" stroke-linecap="round" opacity="0.96"/>`,
    )
    .join("");
  const stars = points
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.2 : 1.7}" fill="#fff7df"/><circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 4.8 : 3.9}" fill="none" stroke="#e1bd6b" stroke-width="0.36" opacity="0.72"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 90" width="${w}" height="${h}">${lines}${stars}</svg>`;
}

export function horoscopeImagePath(
  q: HoroscopeCardQuery,
  format?: "portrait",
): string {
  const p = new URLSearchParams();
  for (const k of ["sign", "period", "d", "lang"] as const)
    if (q[k]) p.set(k, q[k]!);
  if (format) p.set("format", format);
  return `/api/og/horoscope?${p.toString()}`;
}
