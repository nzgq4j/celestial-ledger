import "server-only";
import { numCompat, reduce } from "@/celestial-atlas/src/engine/atlas";
import { LUCKY_COUNT, LUCKY_MAX } from "@/celestial-atlas/src/engine/lucky";
import { fill } from "@/celestial-atlas/src/i18n/strings";
import {
  CONTENT,
  STRINGS,
  noonOf,
  shareLocale,
  type ShareLocale,
} from "./app-content";
import type { TextBlock } from "./og-blocks";

// A shared numbers link turned into what its preview card shows, made from the app's own
// numerology text so it matches the card drawn on the device:
//   /numbers?type=lifePath|expression|soulUrge|personality|birthday&n=<number>&lang=…
//   /numbers?type=cycles&y=<year>&m=<month>&d=<day>&date=<YYYY-MM-DD>&lang=…
//   /numbers?type=lucky&v=<six numbers joined by ->&date=<YYYY-MM-DD>&lang=…
//   /numbers?type=compat&a=<life path>&b=<life path>&lang=…
// The link holds only the numbers and the date they were read; no name or birth date.

export const CORE_TYPES = [
  "lifePath",
  "expression",
  "soulUrge",
  "personality",
  "birthday",
] as const;
type CoreType = (typeof CORE_TYPES)[number];
const CORE_NUMBERS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]);

export type NumbersCardQuery = {
  type?: string | null;
  n?: string | null;
  y?: string | null;
  m?: string | null;
  d?: string | null;
  date?: string | null;
  v?: string | null;
  a?: string | null;
  b?: string | null;
  lang?: string | null;
};

export interface NumbersFigure {
  value: number;
  label?: string;
}

export interface NumbersCardContent {
  locale: ShareLocale;
  eyebrow: string;
  figures: NumbersFigure[];
  joiner?: string;
  title: string;
  subtitle?: string;
  blocks: TextBlock[];
  /** The link preview's title. */
  pageTitle: string;
  description: string;
  read: string;
  openApp: string;
}

/** A whole number from a link parameter, or null. */
const int = (v: string | null | undefined): number | null =>
  v != null && /^\d{1,2}$/.test(v) ? +v : null;

export function numbersCardContent(
  q: NumbersCardQuery,
): NumbersCardContent | null {
  const locale = shareLocale(q.lang);
  const c = CONTENT[locale];
  const s = STRINGS[locale].numbers;
  const t = STRINGS[locale].shareNumbers;
  const base = { locale, read: t.read, openApp: t.openApp };

  if (CORE_TYPES.includes(q.type as CoreType)) {
    const n = int(q.n);
    if (n == null || !CORE_NUMBERS.has(n)) return null;
    // A Birthday number is the day reduced, so 33 cannot occur.
    if (q.type === "birthday" && n === 33) return null;
    const type = c.numTypes[q.type as CoreType];
    const nm = c.num[n];
    return {
      ...base,
      eyebrow: `${t.eyebrow} · ${type.label}`,
      figures: [{ value: n }],
      title: nm.title,
      subtitle: nm.keywords,
      blocks: [
        { kind: "text", text: type.frame },
        { kind: "text", text: nm.core },
        { kind: "label", text: s.love },
        { kind: "text", text: nm.love },
        { kind: "label", text: s.work },
        { kind: "text", text: nm.work },
        { kind: "label", text: s.challenge },
        { kind: "text", text: nm.challenge },
      ],
      pageTitle: fill(t.coreTitle, { type: type.label, n, title: nm.title }),
      description: `${nm.keywords}. ${nm.core}`,
    };
  }

  if (q.type === "cycles") {
    const y = int(q.y),
      m = int(q.m),
      d = int(q.d);
    const at = noonOf(q.date);
    if (y == null || m == null || d == null || !at) return null;
    if (y < 1 || y > 9) return null;
    // The month and day follow from the year and the date, as the app counts them.
    if (m !== reduce(y + at.getMonth() + 1, false)) return null;
    if (d !== reduce(m + at.getDate(), false)) return null;
    const dateLabel = at.toLocaleDateString(c.locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const monthLabel = at.toLocaleDateString(c.locale, {
      month: "long",
      year: "numeric",
    });
    return {
      ...base,
      eyebrow: `${t.eyebrow} · ${s.cycles}`,
      figures: [
        { value: y, label: s.personalYear },
        { value: m, label: s.personalMonth },
        { value: d, label: s.personalDay },
      ],
      title: dateLabel,
      blocks: [
        { kind: "label", text: `${s.personalYear} · ${at.getFullYear()}` },
        { kind: "text", text: c.personalYear[y] },
        { kind: "label", text: `${s.personalMonth} · ${monthLabel}` },
        { kind: "text", text: fill(s.monthTheme, { text: c.personalDay[m] }) },
        { kind: "label", text: `${s.personalDay} · ${s.today}` },
        { kind: "text", text: c.personalDay[d] },
      ],
      pageTitle: t.cyclesTitle,
      description: `${dateLabel}. ${s.personalYear} ${y} · ${s.personalMonth} ${m} · ${s.personalDay} ${d}. ${c.personalYear[y]}`,
    };
  }

  if (q.type === "lucky") {
    const at = noonOf(q.date);
    const values = (q.v ?? "").split("-").map(int);
    if (!at || values.length !== LUCKY_COUNT) return null;
    // Six different numbers from 1 to 49, lowest first, as the app shows them.
    if (
      !values.every(
        (v, i) =>
          v != null && v >= 1 && v <= LUCKY_MAX && v > (values[i - 1] ?? 0),
      )
    )
      return null;
    const dateLabel = at.toLocaleDateString(c.locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    return {
      ...base,
      eyebrow: `${t.eyebrow} · ${s.lucky.tab}`,
      figures: values.map((value) => ({ value: value! })),
      title: dateLabel,
      blocks: [{ kind: "text", text: t.luckyAbout }],
      pageTitle: `${t.luckyTitle}: ${values.join(" · ")}`,
      description: `${dateLabel}. ${t.luckyAbout}`,
    };
  }

  if (q.type === "compat") {
    const a = int(q.a),
      b = int(q.b);
    if (a == null || b == null || !CORE_NUMBERS.has(a) || !CORE_NUMBERS.has(b))
      return null;
    const r = numCompat(a, b, c);
    return {
      ...base,
      eyebrow: `${t.eyebrow} · ${t.lifePath}`,
      figures: [{ value: a }, { value: b }],
      joiner: "&",
      title: r.band,
      subtitle: `${r.score}/100`,
      blocks: [{ kind: "text", text: r.text }],
      pageTitle: fill(t.compatTitle, { a, b, band: r.band }),
      description: r.text,
    };
  }

  return null;
}

const KEYS = [
  "type",
  "n",
  "y",
  "m",
  "d",
  "date",
  "v",
  "a",
  "b",
  "lang",
] as const;

export function numbersImagePath(
  q: NumbersCardQuery,
  format?: "portrait",
): string {
  const p = new URLSearchParams();
  for (const k of KEYS) if (q[k]) p.set(k, q[k]!);
  if (format) p.set("format", format);
  return `/api/og/numbers?${p.toString()}`;
}

export const numbersQuery = (url: URL): NumbersCardQuery =>
  Object.fromEntries(KEYS.map((k) => [k, url.searchParams.get(k)]));
