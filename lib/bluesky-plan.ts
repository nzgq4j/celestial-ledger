import "server-only";
import { horoscopeCardContent } from "@/lib/horoscope-card";
import { CORE_TYPES, numbersCardContent } from "@/lib/numbers-card";
import { SITE } from "@/lib/share-page";
import { tarotCardContent } from "@/lib/tarot-card";
import { CONTENT } from "@/lib/app-content";
import TAROT_DATA from "@/celestial-atlas/src/engine/tarotData";
import {
  TAROT_CARD_NAMES,
  TAROT_DECK_NAMES,
} from "@/celestial-atlas/src/ui/tarotNames";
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

// Automatic Bluesky posts of three kinds, each with its own switch and posts a day:
//   horoscope   a sign's daily horoscope; signs on a random rotation of twelve
//   tarot       a card of the day (daily draw, upright) from a random deck; cards on a random
//               rotation of all 78
//   numerology  one core number's meaning (Life Path, Expression, Soul Urge, Personality or
//               Birthday); on a random rotation of every type and number
// A rotation round closes once every subject in it has had a post; then a new round starts.
// The scheduled job (/api/internal/bluesky, every 10 minutes) keeps the next seven UTC days
// planned: for each kind switched on, its posts a day at random times, kept at least 15 minutes
// from every other post planned that day. Switching posting or a kind off removes its posts still
// planned; changing a kind's posts a day re-plans it from tomorrow. Each post carries its card
// (the same image as a shared link) and alt text holding the whole reading.
//
// Rules: at most one post per run; none within 15 minutes of the previous post, whatever its kind
// and including posts by hand (enforced in the database by atlas_bluesky_claim); a planned post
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
/** Quiet time after any post by the account, of any kind. */
export const GAP_MS = 15 * MINUTE;
/** How late a planned post may still go out. */
export const LATE_MS = 3 * HOUR;
/** Planned posts are at least this far apart on a full day (24 h / per_day, less margins). */
const MIN_SPACING_MS = 2 * HOUR;

export type PostRow =
  Database["public"]["Tables"]["atlas_bluesky_posts"]["Row"];

export const KINDS = ["horoscope", "tarot", "numerology"] as const;
export type Kind = (typeof KINDS)[number];

export const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dayStart = (ms: number) => Math.floor(ms / DAY) * DAY;

// ---- Rotations ---------------------------------------------------------------------------------

/** Tarot decks a card of the day is drawn from. */
export const TAROT_DECKS = Object.keys(TAROT_DECK_NAMES.en);
/** All 78 cards. */
export const TAROT_CARDS = Object.keys(TAROT_CARD_NAMES.en);
const CORE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
/** Every core number meaning, as 'type:number' (a Birthday number is never 33). */
export const NUMBER_SUBJECTS = CORE_TYPES.flatMap((t) =>
  CORE_NUMBERS.filter((n) => !(t === "birthday" && n === 33)).map(
    (n) => `${t}:${n}`,
  ),
);

/** What each kind rotates through. */
export const POOLS: Record<Kind, readonly string[]> = {
  horoscope: SIGNS,
  tarot: TAROT_CARDS,
  numerology: NUMBER_SUBJECTS,
};

/**
 * Subjects already posted in the current round, from automatic posts oldest first: a round
 * closes once every subject in the pool has had a post.
 */
export function currentRound(
  oldestFirst: string[],
  pool: readonly string[] = SIGNS,
): Set<string> {
  let used = new Set<string>();
  for (const s of oldestFirst) {
    if (!pool.includes(s)) continue;
    used.add(s);
    if (used.size === pool.length) used = new Set();
  }
  return used;
}

/** `n` different subjects at random, first from those not yet posted in this round, then from a new round. */
export function pickFrom<T extends string>(
  pool: readonly T[],
  used: Set<string>,
  n: number,
  rand = Math.random,
): T[] {
  const shuffle = (xs: T[]) => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(rand() * (i + 1)));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const left = shuffle(pool.filter((s) => !used.has(s)));
  const picked = left.slice(0, n);
  if (picked.length < n)
    picked.push(
      ...shuffle(pool.filter((s) => !picked.includes(s))).slice(
        0,
        n - picked.length,
      ),
    );
  return picked;
}

export const pickSigns = (used: Set<string>, n: number, rand = Math.random) =>
  pickFrom(SIGNS, used, n, rand);

/** The rotation key of a post: its sign, its card (whatever the deck) or its number subject. */
export function rotationKey(
  row: Pick<PostRow, "kind" | "sign" | "subject">,
): string | null {
  if (row.kind === "horoscope") return row.sign;
  if (row.kind === "tarot") return row.subject?.split(":")[1] ?? null;
  return row.subject;
}

/** The stored subject for a rotation key: tarot cards get a deck at random. */
export function subjectFor(kind: Kind, key: string, rand = Math.random) {
  if (kind === "horoscope") return { sign: key, subject: null };
  if (kind === "tarot") {
    const deck =
      TAROT_DECKS[
        Math.min(
          TAROT_DECKS.length - 1,
          Math.floor(rand() * TAROT_DECKS.length),
        )
      ];
    return { sign: null, subject: `${deck}:${key}` };
  }
  return { sign: null, subject: key };
}

// ---- Times -------------------------------------------------------------------------------------

const clear = (t: number, taken: number[]) =>
  taken.every((x) => Math.abs(x - t) >= GAP_MS);

/**
 * Random times for the day's posts (UTC), from five minutes from now to the end of the day: the
 * remaining time is split into equal parts and each post gets a random minute inside the middle
 * 80% of its part, so posts never bunch up. Every time is kept at least 15 minutes from the
 * times in `taken` (other posts that day, of any kind) and from each other; a part with no such
 * minute gets no post. Fewer posts when less of the day is left (at least two hours per post);
 * none when under an hour is left.
 */
export function planSlots(
  now: number,
  perDay: number,
  rand = Math.random,
  taken: number[] = [],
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
  const busy = [...taken];
  const slots: number[] = [];
  for (let i = 0; i < n; i++) {
    const lo = Math.ceil((from + i * part + 0.1 * part) / MINUTE) * MINUTE;
    const hi = Math.floor((from + i * part + 0.9 * part) / MINUTE) * MINUTE;
    let t = Math.floor((lo + rand() * (hi - lo)) / MINUTE) * MINUTE;
    if (!clear(t, busy)) {
      // The nearest free minute in this part, searching outwards from the random one.
      let found: number | null = null;
      for (let d = MINUTE; d <= hi - lo && found == null; d += MINUTE) {
        if (t + d <= hi && clear(t + d, busy)) found = t + d;
        else if (t - d >= lo && clear(t - d, busy)) found = t - d;
      }
      if (found == null) continue;
      t = found;
    }
    busy.push(t);
    slots.push(t);
  }
  return slots;
}

// ---- Drafts ------------------------------------------------------------------------------------

export interface Draft {
  text: string;
  facets: Facet[];
  alt: string;
  link: string;
  /** Path of the portrait card on this site. */
  image: string;
  langs: string[];
}

const LABEL = "celestialatlas.app";
const hashtags = (tags: string[]) => tags.map((t) => `#${t}`).join(" ");
const tagOf = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, "");

/** Builds the text from its parts, fitting `body` into what room is left under 300 graphemes. */
function compose(head: string, body: string, cta: string, tags: string) {
  const build = (b: string) =>
    [head, ...(b ? [b] : []), `${cta}: ${LABEL}`, tags].join("\n\n");
  const room = MAX_GRAPHEMES - graphemes(build("")) - 2;
  return build(fitText(body, room));
}

const finish = (
  text: string,
  alt: string,
  link: string,
  image: string,
): Draft => ({
  text,
  facets: detectFacets(text, [{ label: LABEL, uri: link }]),
  alt: fitText(alt, MAX_ALT),
  link,
  image,
  langs: ["en"],
});

const longDate = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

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
  const text = compose(
    `${c.glyph} ${c.name} · ${c.kind}\n${c.date}`,
    c.description,
    "Full reading",
    hashtags([
      tagOf(c.name),
      "astrology",
      "horoscope",
      period === "daily" ? "dailyhoroscope" : "weeklyhoroscope",
    ]),
  );
  let alt = `Celestial Atlas ${c.kind.toLowerCase()} card for ${c.name}, ${c.date}.`;
  let label = "";
  for (const b of c.blocks) {
    if (b.kind === "label") {
      label = b.text;
      continue;
    }
    alt += ` ${label ? `${label}: ` : ""}${b.text}`;
    label = "";
  }
  return finish(
    text,
    alt,
    link,
    `/api/og/horoscope?${params.toString()}&format=portrait`,
  );
}

/**
 * A tarot card of the day: the card drawn upright in the Daily Draw spread from the given deck,
 * with the app's own reading of it, a link to the shared reading and hashtags. Null for an
 * unknown deck, card or date.
 */
export function draftTarot(subject: string, day: string): Draft | null {
  const [deck, card] = subject.split(":");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !TAROT_CARDS.includes(card))
    return null;
  const q = { spread: "daily", deck, cards: card, lang: "en" };
  const c = tarotCardContent(q);
  if (!c) return null;
  const params = new URLSearchParams(q);
  const link = `${SITE}/tarot?${params.toString()}`;
  const name = c.cards[0].name;
  // The post shows the card's upright meaning; the alt text adds the reading's opening line (the
  // card and its theme). The rest of "Reading it together" compares several cards, so a single
  // card leaves it out.
  const meaning = TAROT_DATA.find((x) => x.id === card)?.upright ?? "";
  const body = [c.together[0], meaning].filter(Boolean).join(" ");
  const text = compose(
    `✦ Tarot card of the day · ${name}\n${longDate(day)}`,
    meaning || body,
    "Draw your own",
    hashtags(["tarot", "tarotcard", "cardoftheday", tagOf(name)]),
  );
  const deckName = c.deck.startsWith("The ") ? c.deck : `the ${c.deck}`;
  const alt = `Celestial Atlas tarot card of the day for ${longDate(day)}: ${name}, upright, from ${deckName} deck. ${body}`;
  return finish(
    text,
    alt,
    link,
    `/api/og/tarot?${params.toString()}&format=portrait`,
  );
}

const NUMBER_TAGS: Record<string, string> = {
  lifePath: "lifepath",
  expression: "expressionnumber",
  soulUrge: "soulurge",
  personality: "personalitynumber",
  birthday: "birthdaynumber",
};

/**
 * One core number's meaning (e.g. Life Path 7): its title and keywords, as much of its meaning
 * as fits, a link to the shared card and hashtags. Null for an unknown type or number.
 */
export function draftNumerology(subject: string): Draft | null {
  const [type, n] = subject.split(":");
  if (!NUMBER_SUBJECTS.includes(subject)) return null;
  const q = { type, n, lang: "en" };
  const c = numbersCardContent(q);
  if (!c) return null;
  const label = CONTENT.en.numTypes[type as (typeof CORE_TYPES)[number]].label;
  const params = new URLSearchParams(q);
  const link = `${SITE}/numbers?${params.toString()}`;
  const core = c.blocks[1]?.kind === "text" ? c.blocks[1].text : c.description;
  const text = compose(
    `${label} ${n} · ${c.title}\n${c.subtitle ?? ""}`.trim(),
    core,
    "Find your numbers",
    hashtags(["numerology", NUMBER_TAGS[type], `${NUMBER_TAGS[type]}${n}`]),
  );
  let alt = `Celestial Atlas numerology card: ${label} ${n}, ${c.title}.${c.subtitle ? ` ${c.subtitle}.` : ""}`;
  let lab = "";
  for (const b of c.blocks) {
    if (b.kind === "label") {
      lab = b.text;
      continue;
    }
    alt += ` ${lab ? `${lab}: ` : ""}${b.text}`;
    lab = "";
  }
  return finish(
    text,
    alt,
    link,
    `/api/og/numbers?${params.toString()}&format=portrait`,
  );
}

export type PostSubject = Pick<
  PostRow,
  "kind" | "sign" | "period" | "subject" | "day"
>;

/** The draft for any post row. */
export function draftFor(row: PostSubject): Draft | null {
  if (row.kind === "tarot")
    return row.subject ? draftTarot(row.subject, row.day) : null;
  if (row.kind === "numerology")
    return row.subject ? draftNumerology(row.subject) : null;
  return row.sign
    ? draftHoroscope(row.sign, row.period as Period, row.day)
    : null;
}

// ---- Posting -----------------------------------------------------------------------------------

export type PostOutcome =
  { ok: true; url: string } | { ok: false; error: string };

/**
 * Publishes one claimed row (status 'posting'): drafts the post, draws its card and records the
 * result. A card that cannot be drawn leaves the post as text only.
 */
export async function publishRow(
  db: Db,
  row: PostSubject & { id: string },
): Promise<PostOutcome> {
  const draft = draftFor(row);
  if (!draft) {
    await db
      .from("atlas_bluesky_posts")
      .update({ status: "failed", error: "no reading for this post" })
      .eq("id", row.id);
    return { ok: false, error: "no_reading" };
  }
  try {
    const { cardImage } = await import("@/lib/bluesky-card");
    const image = await cardImage(draft.image);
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

export type ClaimResult = "claimed" | "gap" | "taken";

/**
 * Claims a row for posting, in the database under a lock: 'gap' when a post went out (or is being
 * sent) within the last 15 minutes, 'taken' when the row is no longer in one of `from`.
 */
export async function claim(
  db: Db,
  id: string,
  from: string[],
): Promise<ClaimResult> {
  const { data, error } = await db.rpc("atlas_bluesky_claim", {
    p_id: id,
    p_from: from,
    p_gap_seconds: GAP_MS / 1000,
  });
  if (error) return "taken";
  return data === "claimed" || data === "gap" ? data : "taken";
}

/** When the account last posted from here (ms; 0 when never). */
export async function lastPosted(db: Db): Promise<number> {
  const { data } = await db
    .from("atlas_bluesky_posts")
    .select("posted_at")
    .not("posted_at", "is", null)
    .order("posted_at", { ascending: false })
    .limit(1);
  return data?.[0]?.posted_at ? Date.parse(data[0].posted_at) : 0;
}

// ---- Planning ahead ----------------------------------------------------------------------------

/** How many UTC days ahead automatic posts are planned (today included), so the calendar shows them. */
export const PLAN_DAYS = 7;

export interface PlannedPost {
  key: string;
  day: string;
  slot_at: string;
}

/**
 * The automatic posts of one kind to add: for each of the next PLAN_DAYS UTC days that has none
 * of that kind yet, `perDay` random times (today: only the rest of the day), each at least 15
 * minutes from the times in `taken`, and subjects drawn from the kind's rotation, continuing the
 * current round from day to day. Pure, for tests.
 */
export function planDays(
  now: number,
  perDay: number,
  plannedDays: Set<string>,
  roundUsed: Set<string>,
  rand = Math.random,
  pool: readonly string[] = SIGNS,
  taken: number[] = [],
): PlannedPost[] {
  const out: PlannedPost[] = [];
  const used = new Set(roundUsed);
  for (let i = 0; i < PLAN_DAYS; i++) {
    const start = dayStart(now) + i * DAY;
    const day = utcDay(start);
    if (plannedDays.has(day)) continue;
    const dayTaken = taken.filter(
      (t) => t >= start - DAY && t < start + 2 * DAY,
    );
    const slots = planSlots(i === 0 ? now : start, perDay, rand, dayTaken);
    if (!slots.length) continue;
    const keys = pickFrom(pool, used, slots.length, rand);
    for (const k of keys) {
      used.add(k);
      if (used.size === pool.length) used.clear();
    }
    slots.forEach((t, k) =>
      out.push({ key: keys[k], day, slot_at: new Date(t).toISOString() }),
    );
  }
  return out;
}

export interface KindSettings {
  on: boolean;
  perDay: number;
}
export type Settings = { enabled: boolean } & Record<Kind, KindSettings>;

type SettingsRow = Pick<
  Database["public"]["Tables"]["atlas_bluesky_settings"]["Row"],
  | "enabled"
  | "per_day"
  | "horoscope_enabled"
  | "tarot_enabled"
  | "tarot_per_day"
  | "numerology_enabled"
  | "numerology_per_day"
>;
export const SETTINGS_COLUMNS =
  "enabled, per_day, horoscope_enabled, tarot_enabled, tarot_per_day, numerology_enabled, numerology_per_day";

export function settingsOf(s: SettingsRow | null | undefined): Settings {
  return {
    enabled: s?.enabled ?? false,
    horoscope: { on: s?.horoscope_enabled ?? true, perDay: s?.per_day ?? 3 },
    tarot: { on: s?.tarot_enabled ?? false, perDay: s?.tarot_per_day ?? 1 },
    numerology: {
      on: s?.numerology_enabled ?? false,
      perDay: s?.numerology_per_day ?? 1,
    },
  };
}

/**
 * Plans automatic posts for the next PLAN_DAYS days, for every kind switched on, on the days
 * with none of that kind yet; every new time is kept at least 15 minutes from every other post
 * on the calendar. Returns how many were planned.
 */
export async function planAhead(
  db: Db,
  now: number,
  settings: Settings,
  rand = Math.random,
): Promise<number> {
  const today = utcDay(now);
  const last = utcDay(dayStart(now) + (PLAN_DAYS - 1) * DAY);
  const { data: existing } = await db
    .from("atlas_bluesky_posts")
    .select("kind, day, manual, status, slot_at")
    .gte("day", utcDay(dayStart(now) - DAY))
    .lte("day", last);
  const rows = existing ?? [];
  const taken = rows
    .filter((r) => r.status !== "skipped")
    .map((r) => Date.parse(r.slot_at));
  let planned = 0;
  for (const kind of KINDS) {
    const k = settings[kind];
    if (!k.on) continue;
    const plannedDays = new Set(
      rows
        .filter((r) => r.kind === kind && !r.manual && r.day >= today)
        .map((r) => r.day),
    );
    if (plannedDays.size >= PLAN_DAYS) continue;
    const { data: recent } = await db
      .from("atlas_bluesky_posts")
      .select("kind, sign, subject, slot_at")
      .eq("manual", false)
      .eq("kind", kind)
      .in("status", ["planned", "posting", "posted"])
      .order("slot_at", { ascending: false })
      .limit(200);
    const oldestFirst = (recent ?? [])
      .map(rotationKey)
      .filter((x): x is string => !!x)
      .reverse();
    const add = planDays(
      now,
      k.perDay,
      plannedDays,
      currentRound(oldestFirst, POOLS[kind]),
      rand,
      POOLS[kind],
      taken,
    );
    if (!add.length) continue;
    const { error } = await db.from("atlas_bluesky_posts").insert(
      add.map((r) => ({
        kind,
        ...subjectFor(kind, r.key, rand),
        day: r.day,
        slot_at: r.slot_at,
        period: "daily",
        manual: false,
        status: "planned",
      })),
    );
    if (error) continue;
    planned += add.length;
    taken.push(...add.map((r) => Date.parse(r.slot_at)));
  }
  return planned;
}

/**
 * Removes automatic posts still planned after `now`, so they are planned again with the current
 * settings: when posting or a kind is switched off (all of them) or a kind's posts a day changes
 * (days after today). Without `kind`, every kind.
 */
export async function clearPlanned(
  db: Db,
  now: number,
  scope: "all" | "later_days",
  kind?: Kind,
): Promise<void> {
  let q = db
    .from("atlas_bluesky_posts")
    .delete()
    .eq("manual", false)
    .eq("status", "planned")
    .gt("slot_at", new Date(now).toISOString());
  if (kind) q = q.eq("kind", kind);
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
    .select(SETTINGS_COLUMNS)
    .eq("id", 1)
    .maybeSingle();
  const settings = settingsOf(s);
  if (!settings.enabled) return { skipped: "off" };
  if (!(await connected(db))) return { skipped: "not_connected" };
  const planned = await planAhead(db, now, settings);
  await db
    .from("atlas_bluesky_posts")
    .update({ status: "missed", error: "more than three hours late" })
    .eq("status", "planned")
    .lt("slot_at", new Date(now - LATE_MS).toISOString());
  const { data: due } = await db
    .from("atlas_bluesky_posts")
    .select("id, kind, sign, period, subject, day")
    .eq("status", "planned")
    .lte("slot_at", new Date(now).toISOString())
    .order("slot_at", { ascending: true })
    .limit(1);
  const row = due?.[0];
  if (!row)
    return planned ? { planned, posted: false } : { skipped: "none_due" };
  const c = await claim(db, row.id, ["planned"]);
  if (c !== "claimed") return { skipped: c };
  const r = await publishRow(db, row);
  return r.ok
    ? { planned, posted: true }
    : { planned, posted: false, error: r.error };
}
