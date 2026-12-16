import "server-only";
import { horoscopeCardContent } from "@/lib/horoscope-card";
import { SITE } from "@/lib/share-page";
import {
  MAX_ALT,
  MAX_GRAPHEMES,
  connected,
  detectFacets,
  fitText,
  graphemes,
  publishPost,
  type Db,
  type Facet,
} from "@/lib/bluesky";
import type { Database } from "@/lib/supabase/database.types";

// Automatic Bluesky posts: a few signs a day on a random rotation. The scheduled job
// (/api/internal/bluesky, every 10 minutes) keeps the next seven UTC days planned: `per_day` posts
// a day at random times, for signs drawn at random from those not yet posted in the current round
// of twelve; when every sign has had a post, a new round starts. Switching posting off removes the
// posts still planned; changing posts a day re-plans the days after today. Each post is that sign's daily horoscope from the app's own engine,
// with its card (the same image as a shared horoscope link) and alt text holding the whole reading.
//
// Rules: at most one post per run; none within 10 minutes of the previous post; a planned post
// more than three hours late is marked missed instead of going out late.

export const SIGNS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;
export type Sign = (typeof SIGNS)[number];
export type Period = "daily" | "weekly";
export const isSign = (v: unknown): v is Sign =>
  typeof v === "string" && (SIGNS as readonly string[]).includes(v);

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Quiet time after any post by the account. */
export const GAP_MS = 10 * MINUTE;
/** How late a planned post may still go out. */
export const LATE_MS = 3 * HOUR;
/** Planned posts are at least this far apart on a full day (24 h / per_day, less margins). */
const MIN_SPACING_MS = 2 * HOUR;

export type PostRow =
  Database["public"]["Tables"]["atlas_bluesky_posts"]["Row"];

export const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dayStart = (ms: number) => Math.floor(ms / DAY) * DAY;

/**
 * Signs already posted in the current round, from automatic posts oldest first: a round closes
 * once all twelve signs have had a post.
 */
export function currentRound(signsOldestFirst: string[]): Set<string> {
  let used = new Set<string>();
  for (const s of signsOldestFirst) {
    used.add(s);
    if (used.size === SIGNS.length) used = new Set();
  }
  return used;
}

/** `n` different signs at random, first from those not yet posted in this round, then from a new round. */
export function pickSigns(
  used: Set<string>,
  n: number,
  rand = Math.random,
): Sign[] {
  const shuffle = <T>(xs: T[]) => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(rand() * (i + 1)));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const left = shuffle(SIGNS.filter((s) => !used.has(s)));
  const picked = left.slice(0, n);
  if (picked.length < n)
    picked.push(
      ...shuffle(SIGNS.filter((s) => !picked.includes(s))).slice(
        0,
        n - picked.length,
      ),
    );
  return picked;
}

/**
 * Random times for today's posts (UTC), from five minutes from now to the end of the day: the
 * remaining time is split into equal parts and each post gets a random minute inside the middle
 * 80% of its part, so posts never bunch up. Fewer posts when less of the day is left (at least two
 * hours per post); none when under an hour is left.
 */
export function planSlots(
  now: number,
  perDay: number,
  rand = Math.random,
): number[] {
  const from = Math.ceil((now + 5 * MINUTE) / MINUTE) * MINUTE;
  const end = dayStart(now) + DAY;
  const window = end - from;
  if (window < HOUR) return [];
  const n = Math.max(
    1,
    Math.min(perDay, Math.floor(window / MIN_SPACING_MS) || 1),
  );
  const part = window / n;
  const slots: number[] = [];
  for (let i = 0; i < n; i++) {
    const lo = from + i * part + 0.1 * part;
    const span = 0.8 * part;
    slots.push(Math.floor((lo + rand() * span) / MINUTE) * MINUTE);
  }
  return slots;
}

export interface Draft {
  text: string;
  facets: Facet[];
  alt: string;
  link: string;
  /** Path of the portrait card on this site. */
  image: string;
  langs: string[];
}

/**
 * The post for one sign's horoscope (English, the account's language): the sign and date, as much
 * of the overview as fits, a link to the full reading and hashtags, within 300 graphemes; alt text
 * holding the whole reading drawn on the card. Null for an unknown sign or date.
 */
export function draftHoroscope(
  sign: string,
  period: Period,
  day: string,
): Draft | null {
  const q = { sign, period, d: day, lang: "en" };
  const c = horoscopeCardContent(q);
  if (!c) return null;
  const params = new URLSearchParams(q);
  const link = `${SITE}/horoscope?${params.toString()}`;
  const label = "celestialatlas.app";
  const tags = [
    c.name.replace(/[^\p{L}\p{N}]+/gu, ""),
    "astrology",
    "horoscope",
    period === "daily" ? "dailyhoroscope" : "weeklyhoroscope",
  ]
    .map((t) => `#${t}`)
    .join(" ");
  const build = (overview: string) =>
    [
      `${c.glyph} ${c.name} · ${c.kind}\n${c.date}`,
      ...(overview ? [overview] : []),
      `Full reading: ${label}`,
      tags,
    ].join("\n\n");
  const room = MAX_GRAPHEMES - graphemes(build("")) - 2;
  const text = build(fitText(c.description, room));

  let alt = `Celestial Atlas ${c.kind.toLowerCase()} card for ${c.name}, ${c.date}.`;
  let label2 = "";
  for (const b of c.blocks) {
    if (b.kind === "label") {
      label2 = b.text;
      continue;
    }
    alt += ` ${label2 ? `${label2}: ` : ""}${b.text}`;
    label2 = "";
  }
  return {
    text,
    facets: detectFacets(text, [{ label, uri: link }]),
    alt: fitText(alt, MAX_ALT),
    link,
    image: `/api/og/horoscope?${params.toString()}&format=portrait`,
    langs: ["en"],
  };
}

export type PostOutcome =
  { ok: true; url: string } | { ok: false; error: string };

/**
 * Publishes one claimed row (status 'posting'): drafts the post, draws its card and records the
 * result. A card that cannot be drawn leaves the post as text only.
 */
export async function publishRow(
  db: Db,
  row: Pick<PostRow, "id" | "sign" | "period" | "day">,
): Promise<PostOutcome> {
  const draft = draftHoroscope(row.sign, row.period as Period, row.day);
  if (!draft) {
    await db
      .from("atlas_bluesky_posts")
      .update({ status: "failed", error: "no reading for this sign and day" })
      .eq("id", row.id);
    return { ok: false, error: "no_reading" };
  }
  try {
    const { horoscopeCard } = await import("@/lib/bluesky-card");
    const image = await horoscopeCard(row.sign, row.period as Period, row.day);
    const res = await publishPost(
      db,
      {
        text: draft.text,
        facets: draft.facets,
        alt: image ? draft.alt : "",
        langs: draft.langs,
      },
      image,
    );
    await db
      .from("atlas_bluesky_posts")
      .update({
        status: "posted",
        text: draft.text,
        alt: image ? draft.alt : null,
        post_uri: res.uri,
        post_url: res.url,
        posted_at: new Date().toISOString(),
        error: null,
      })
      .eq("id", row.id);
    return { ok: true, url: res.url };
  } catch (e) {
    const error = String((e as Error)?.message ?? e).slice(0, 500);
    await db
      .from("atlas_bluesky_posts")
      .update({ status: "failed", error, text: draft.text })
      .eq("id", row.id);
    return { ok: false, error };
  }
}

/** Claims a planned, failed or missed row for posting; false if another run already has it. */
export async function claim(
  db: Db,
  id: string,
  from: string[],
): Promise<boolean> {
  const { data, error } = await db
    .from("atlas_bluesky_posts")
    .update({ status: "posting", error: null })
    .eq("id", id)
    .in("status", from)
    .select("id");
  return !error && !!data?.length;
}

/** When the account last posted from here (ms; 0 when never). */
async function lastPosted(db: Db): Promise<number> {
  const { data } = await db
    .from("atlas_bluesky_posts")
    .select("posted_at")
    .not("posted_at", "is", null)
    .order("posted_at", { ascending: false })
    .limit(1);
  return data?.[0]?.posted_at ? Date.parse(data[0].posted_at) : 0;
}

/** How many UTC days ahead automatic posts are planned (today included), so the calendar shows them. */
export const PLAN_DAYS = 7;

export interface PlannedPost {
  sign: Sign;
  day: string;
  slot_at: string;
}

/**
 * The automatic posts to add: for each of the next PLAN_DAYS UTC days that has none yet, `perDay`
 * random times (today: only the rest of the day) and signs drawn from the rotation, continuing
 * the current round from day to day. Pure, for tests.
 */
export function planDays(
  now: number,
  perDay: number,
  plannedDays: Set<string>,
  roundUsed: Set<string>,
  rand = Math.random,
): PlannedPost[] {
  const out: PlannedPost[] = [];
  const used = new Set(roundUsed);
  for (let i = 0; i < PLAN_DAYS; i++) {
    const start = dayStart(now) + i * DAY;
    const day = utcDay(start);
    if (plannedDays.has(day)) continue;
    const slots = planSlots(i === 0 ? now : start, perDay, rand);
    if (!slots.length) continue;
    const signs = pickSigns(used, slots.length, rand);
    for (const sg of signs) {
      used.add(sg);
      if (used.size === SIGNS.length) used.clear();
    }
    slots.forEach((t, k) =>
      out.push({ sign: signs[k], day, slot_at: new Date(t).toISOString() }),
    );
  }
  return out;
}

/** Plans automatic posts for the next PLAN_DAYS days that have none yet. Returns how many were planned. */
export async function planAhead(
  db: Db,
  now: number,
  perDay: number,
  rand = Math.random,
): Promise<number> {
  const today = utcDay(now);
  const last = utcDay(dayStart(now) + (PLAN_DAYS - 1) * DAY);
  const { data: existing } = await db
    .from("atlas_bluesky_posts")
    .select("day")
    .eq("manual", false)
    .gte("day", today)
    .lte("day", last);
  const plannedDays = new Set((existing ?? []).map((r) => r.day));
  if (plannedDays.size >= PLAN_DAYS) return 0;
  const { data: recent } = await db
    .from("atlas_bluesky_posts")
    .select("sign, slot_at")
    .eq("manual", false)
    .in("status", ["planned", "posting", "posted"])
    .order("slot_at", { ascending: false })
    .limit(96);
  const oldestFirst = (recent ?? []).map((r) => r.sign).reverse();
  const rows = planDays(
    now,
    perDay,
    plannedDays,
    currentRound(oldestFirst),
    rand,
  );
  if (!rows.length) return 0;
  const { error } = await db.from("atlas_bluesky_posts").insert(
    rows.map((r) => ({
      ...r,
      period: "daily",
      manual: false,
      status: "planned",
    })),
  );
  return error ? 0 : rows.length;
}

/**
 * Removes automatic posts still planned after `now`, so they are planned again with the current
 * settings: when posting is switched off (all of them) or posts a day changes (days after today).
 */
export async function clearPlanned(
  db: Db,
  now: number,
  scope: "all" | "later_days",
): Promise<void> {
  let q = db
    .from("atlas_bluesky_posts")
    .delete()
    .eq("manual", false)
    .eq("status", "planned")
    .gt("slot_at", new Date(now).toISOString());
  if (scope === "later_days") q = q.gt("day", utcDay(now));
  await q;
}

export type RunResult =
  | { skipped: "off" | "not_connected" | "none_due" | "gap" | "taken" }
  | { planned: number; posted: boolean; error?: string };

/** One run of the scheduled job: plan the week ahead, mark late posts missed, publish at most one due post. */
export async function runBluesky(db: Db, now = Date.now()): Promise<RunResult> {
  const { data: s } = await db
    .from("atlas_bluesky_settings")
    .select("enabled, per_day")
    .eq("id", 1)
    .maybeSingle();
  if (!s?.enabled) return { skipped: "off" };
  if (!(await connected(db))) return { skipped: "not_connected" };
  const planned = await planAhead(db, now, s.per_day);
  await db
    .from("atlas_bluesky_posts")
    .update({ status: "missed", error: "more than three hours late" })
    .eq("status", "planned")
    .lt("slot_at", new Date(now - LATE_MS).toISOString());
  const { data: due } = await db
    .from("atlas_bluesky_posts")
    .select("id, sign, period, day")
    .eq("status", "planned")
    .lte("slot_at", new Date(now).toISOString())
    .order("slot_at", { ascending: true })
    .limit(1);
  const row = due?.[0];
  if (!row)
    return planned ? { planned, posted: false } : { skipped: "none_due" };
  if (now - (await lastPosted(db)) < GAP_MS) return { skipped: "gap" };
  if (!(await claim(db, row.id, ["planned"]))) return { skipped: "taken" };
  const r = await publishRow(db, row);
  return r.ok
    ? { planned, posted: true }
    : { planned, posted: false, error: r.error };
}
