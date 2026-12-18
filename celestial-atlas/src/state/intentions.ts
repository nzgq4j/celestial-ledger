// Personal intentions: a short statement a member sets for a period, connected over time to the
// readings, sky events and journal entries they choose. This module is pure: periods come from the
// app's existing ephemeris (Moon phases) and numerology (personal cycles follow calendar months and
// years, as in engine/energy.ts `cycles`); themes come from a small mapping of the app's existing
// reading content (number and sign keywords, Moon phases, planets, tarot cards). Nothing here scores
// a person or decides whether an intention succeeded; status changes are always the member's.
import { moonElongation, nextMoonPhase } from '../engine/ephemeris';
import { isoDate } from '../engine/energy';
import type { BodyKey } from '../engine/atlas';

/* ---------- Themes ---------- */

export const THEMES = [
  'identity', 'creativity', 'relationships', 'communication', 'transformation', 'reflection', 'stability', 'renewal',
  'independence', 'purpose', 'balance', 'boundaries', 'growth', 'confidence', 'release',
] as const;
export type Theme = (typeof THEMES)[number];
export const isTheme = (t: unknown): t is Theme => typeof t === 'string' && (THEMES as readonly string[]).includes(t);
export const MAX_THEMES = 5;

/**
 * Themes for each reading item, read from the item's existing description in the app's content:
 * numbers from their keywords (NUM), signs from their keywords (SIGNS), Moon phases from their
 * guidance, planets from what they govern, tarot cards from their upright meanings. They are
 * interpretive conventions used to suggest connections, not facts about a person.
 */
export const NUMBER_THEMES: Record<number, Theme[]> = {
  1: ['independence', 'confidence', 'renewal'], // Independence · drive · originality
  2: ['relationships', 'balance'], // Cooperation · sensitivity · partnership
  3: ['creativity', 'communication'], // Expression · creativity · joy
  4: ['stability', 'boundaries'], // Stability · discipline · reliability
  5: ['transformation', 'independence'], // Freedom · change · curiosity
  6: ['relationships', 'purpose'], // Responsibility · care · home
  7: ['reflection', 'growth'], // Analysis · introspection · wisdom
  8: ['confidence', 'purpose'], // Ambition · authority · results
  9: ['release', 'purpose'], // Compassion · completion · idealism
  11: ['reflection', 'purpose'], // Insight · inspiration · sensitivity
  22: ['purpose', 'stability'], // Vision · execution · legacy
  33: ['relationships', 'purpose'], // Compassion · service · guidance
};

export const SIGN_THEMES: Theme[][] = [
  ['confidence', 'independence'], // Aries: bold, direct, competitive
  ['stability'], // Taurus: steady, sensual, loyal
  ['communication', 'growth'], // Gemini: curious, quick, social
  ['relationships', 'boundaries'], // Cancer: protective, intuitive, caring
  ['creativity', 'identity', 'confidence'], // Leo: warm, expressive, generous
  ['stability', 'growth'], // Virgo: precise, practical, helpful
  ['balance', 'relationships'], // Libra: diplomatic, fair, aesthetic
  ['transformation', 'reflection'], // Scorpio: intense, perceptive, loyal
  ['growth', 'purpose'], // Sagittarius: adventurous, candid, optimistic
  ['stability', 'purpose'], // Capricorn: disciplined, strategic, driven
  ['independence', 'identity'], // Aquarius: independent, inventive, principled
  ['reflection', 'creativity'], // Pisces: imaginative, empathetic, fluid
];

/** New Moon, First Quarter, Full Moon, Last Quarter (index in the eight phases). */
export const PHASE_THEMES: Record<0 | 2 | 4 | 6, Theme[]> = {
  0: ['renewal'], 2: ['growth', 'confidence'], 4: ['reflection', 'release'], 6: ['release', 'balance'],
};

export const BODY_THEMES: Record<BodyKey, Theme[]> = {
  sun: ['identity', 'purpose'], moon: ['reflection'], rising: ['identity'],
  mercury: ['communication'], venus: ['relationships', 'balance'], mars: ['confidence'],
  jupiter: ['growth'], saturn: ['stability', 'boundaries'], uranus: ['independence', 'transformation'],
  neptune: ['reflection', 'creativity'], pluto: ['transformation'],
};

/** Major Arcana 0 to 21, from each card's upright meaning. */
export const MAJOR_THEMES: Theme[][] = [
  ['renewal', 'independence'], // The Fool: new beginnings, a leap of faith
  ['confidence', 'creativity'], // The Magician
  ['reflection'], // The High Priestess
  ['creativity', 'growth'], // The Empress
  ['stability', 'boundaries'], // The Emperor
  ['purpose', 'growth'], // The Hierophant
  ['relationships', 'balance'], // The Lovers
  ['confidence', 'purpose'], // The Chariot
  ['confidence', 'boundaries'], // Strength
  ['reflection'], // The Hermit
  ['transformation'], // Wheel of Fortune
  ['balance'], // Justice
  ['reflection', 'release'], // The Hanged Man
  ['transformation', 'release'], // Death
  ['balance'], // Temperance
  ['boundaries', 'release'], // The Devil
  ['transformation'], // The Tower
  ['renewal', 'purpose'], // The Star
  ['reflection'], // The Moon
  ['confidence', 'identity'], // The Sun
  ['renewal', 'reflection'], // Judgement
  ['purpose', 'growth'], // The World
];
export const SUIT_THEMES: Record<'wands' | 'cups' | 'swords' | 'pentacles', Theme[]> = {
  wands: ['creativity', 'confidence'], cups: ['relationships', 'reflection'],
  swords: ['communication', 'boundaries'], pentacles: ['stability', 'growth'],
};

/** Themes of a tarot card id such as "major-17" or "cups-0" (the Ace). */
export function cardThemes(id: string): Theme[] {
  const [group, n] = id.split('-');
  if (group === 'major') return MAJOR_THEMES[Number(n)] ?? [];
  const suit = SUIT_THEMES[group as keyof typeof SUIT_THEMES];
  if (!suit) return [];
  // Aces (index 0) open a suit: a beginning in its area.
  return Number(n) === 0 ? unique([...suit, 'renewal']) : suit;
}

const unique = <T,>(a: T[]): T[] => a.filter((x, i) => a.indexOf(x) === i);

/* ---------- References to readings ---------- */

/** A reference to an existing reading, card, sky event or journal entry. Never the reading's text. */
export type ReadingRef =
  | { kind: 'horoscope'; sign: number; period: 'daily' | 'weekly' | 'monthly'; date: string }
  | { kind: 'numerology'; number: 'personalDay' | 'personalMonth' | 'personalYear' | 'lifePath' | 'expression' | 'soulUrge' | 'personality' | 'birthday'; value: number; date: string }
  | { kind: 'card_of_day'; card: string; reversed: boolean; date: string }
  | { kind: 'tarot'; cards: { id: string; reversed: boolean }[]; spread: string; deck: string; date: string }
  | { kind: 'lunation'; phase: 0 | 2 | 4 | 6; sign: number; date: string }
  | { kind: 'transit'; body: BodyKey; sign: number; retro?: boolean; date: string }
  | { kind: 'chart'; body: BodyKey; sign: number }
  | { kind: 'journal'; entryId: string; type: string; date: string };
export type RefKind = ReadingRef['kind'];

/** A stable key for a reference: the same reading is linked or dismissed once per intention. */
export function refKey(r: ReadingRef): string {
  switch (r.kind) {
    case 'horoscope': return `horoscope:${r.sign}:${r.period}:${r.date}`;
    case 'numerology': return `numerology:${r.number.toLowerCase()}:${r.value}:${r.number.startsWith('personal') ? r.date : 'natal'}`;
    case 'card_of_day': return `card_of_day:${r.date}`;
    case 'tarot': return `tarot:${r.date}:${r.spread}:${r.cards.map(c => `${c.id}${c.reversed ? 'r' : ''}`).join('.')}`.slice(0, 120).toLowerCase();
    case 'lunation': return `lunation:${r.phase}:${r.date}`;
    case 'transit': return `transit:${r.body}:${r.sign}:${r.retro ? 'r' : 'd'}:${r.date}`;
    case 'chart': return `chart:${r.body}:${r.sign}`;
    case 'journal': return `journal:${r.entryId}`.toLowerCase();
  }
}

/** Themes a reading is associated with in the app's content. */
export function refThemes(r: ReadingRef): Theme[] {
  switch (r.kind) {
    case 'horoscope': return SIGN_THEMES[r.sign] ?? [];
    case 'numerology': return NUMBER_THEMES[r.value] ?? [];
    case 'card_of_day': return cardThemes(r.card);
    case 'tarot': return unique(r.cards.flatMap(c => cardThemes(c.id)));
    case 'lunation': return PHASE_THEMES[r.phase] ?? [];
    case 'transit': return unique([...(BODY_THEMES[r.body] ?? []), ...(SIGN_THEMES[r.sign] ?? [])]);
    case 'chart': return unique([...(BODY_THEMES[r.body] ?? []), ...(SIGN_THEMES[r.sign] ?? [])]);
    case 'journal': return [];
  }
}

/** Up to three themes to suggest for an intention set from a reading; the member can change them. */
export const suggestThemes = (r: ReadingRef | null): Theme[] => (r ? refThemes(r).slice(0, 3) : []);

/** Checks a reference read back from storage or the server. */
export function isRef(v: unknown): v is ReadingRef {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  const date = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  const int = (x: unknown, lo: number, hi: number) => Number.isInteger(x) && (x as number) >= lo && (x as number) <= hi;
  switch (r.kind) {
    case 'horoscope': return int(r.sign, 0, 11) && ['daily', 'weekly', 'monthly'].includes(r.period as string) && date(r.date);
    case 'numerology': return typeof r.number === 'string' && int(r.value, 1, 33) && date(r.date);
    case 'card_of_day': return typeof r.card === 'string' && typeof r.reversed === 'boolean' && date(r.date);
    case 'tarot': return Array.isArray(r.cards) && r.cards.length > 0 && r.cards.length <= 12 && typeof r.spread === 'string' && typeof r.deck === 'string' && date(r.date);
    case 'lunation': return [0, 2, 4, 6].includes(r.phase as number) && int(r.sign, 0, 11) && date(r.date);
    case 'transit': return typeof r.body === 'string' && int(r.sign, 0, 11) && date(r.date);
    case 'chart': return typeof r.body === 'string' && int(r.sign, 0, 11);
    case 'journal': return typeof r.entryId === 'string' && date(r.date);
    default: return false;
  }
}

/* ---------- Intentions ---------- */

export type Duration = 'lunar_cycle' | 'full_moon' | 'new_moon' | 'personal_month' | 'personal_year' | 'custom' | 'open';
export const DURATIONS: Duration[] = ['new_moon', 'full_moon', 'lunar_cycle', 'personal_month', 'personal_year', 'custom', 'open'];
export type Status = 'active' | 'paused' | 'completed' | 'released';
export type Action = 'created' | 'edited' | 'paused' | 'resumed' | 'continued' | 'revised' | 'reviewed' | 'completed' | 'released';

export interface HistoryItem { action: Action; at: string; detail: Record<string, unknown> }

export interface IntentionLink {
  id: string;
  kind: RefKind;
  key: string;
  ref: ReadingRef;
  /** The linked journal entry, while it still exists. */
  journalEntryId: string | null;
  themes: Theme[];
  state: 'saved' | 'dismissed';
  createdAt: string;
}

export interface Intention {
  id: string;
  statement: string;
  description: string | null;
  themes: Theme[];
  origin: ReadingRef | null;
  duration: Duration;
  /** Local dates (YYYY-MM-DD) in the member's time zone. */
  startsOn: string;
  endsOn: string | null;
  reviewOn: string | null;
  status: Status;
  notify: boolean;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  history: HistoryItem[];
  links: IntentionLink[];
}

export interface IntentionDraft {
  statement: string;
  description: string;
  themes: Theme[];
  origin: ReadingRef | null;
  duration: Duration;
  endsOn: string | null;
  reviewOn: string | null;
  notify: boolean;
}

export const STATEMENT_MAX = 200;
export const DESCRIPTION_MAX = 2000;

/** Checks a draft before it is saved; returns the problem or null. */
export function draftProblem(d: IntentionDraft, startsOn: string): 'statement' | 'end' | 'review' | null {
  const st = d.statement.trim();
  if (!st || st.length > STATEMENT_MAX || d.description.length > DESCRIPTION_MAX) return 'statement';
  if (d.duration !== 'open' && (!d.endsOn || d.endsOn < startsOn)) return 'end';
  if (d.reviewOn && d.reviewOn < startsOn) return 'review';
  return null;
}

/* ---------- Periods ---------- */

const fromIso = (s: string, h = 12): Date => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, h); };
const lastOfMonth = (d: Date) => isoDate(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));

/**
 * The last day of a period that starts on `start` (local date). Moon phases come from the app's
 * ephemeris; Personal Months and Years follow calendar months and years, as the numerology does.
 * Custom ranges are chosen by the member; open-ended intentions have no end.
 */
export function periodEnd(duration: Duration, start: Date): string | null {
  const from = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0);
  switch (duration) {
    case 'new_moon': case 'full_moon': {
      // The next one after today: a New Moon that falls on the start day begins the period.
      const hit = nextMoonPhase(duration === 'new_moon' ? 0 : 180, new Date(from.getTime() + 86_400_000), 31);
      return hit ? isoDate(hit) : null;
    }
    case 'lunar_cycle': {
      // One full cycle: until the Moon returns to the phase it has today (about 29½ days).
      const elong = moonElongation(new Date(from.getTime() + 12 * 3_600_000));
      const hit = nextMoonPhase(elong, new Date(from.getTime() + 20 * 86_400_000), 15);
      return hit ? isoDate(hit) : null;
    }
    case 'personal_month': return lastOfMonth(from);
    case 'personal_year': return `${from.getFullYear()}-12-31`;
    case 'custom': case 'open': return null;
  }
}

/** Days elapsed and the period's length, for an elapsed-time indicator (never a score). */
export function cyclePosition(i: Pick<Intention, 'startsOn' | 'endsOn'>, today: string): { day: number; total: number } | null {
  if (!i.endsOn) return null;
  const day = Math.round((fromIso(today).getTime() - fromIso(i.startsOn).getTime()) / 86_400_000) + 1;
  const total = Math.round((fromIso(i.endsOn).getTime() - fromIso(i.startsOn).getTime()) / 86_400_000) + 1;
  return { day: Math.max(1, Math.min(day, total)), total };
}

/** Days until a date (negative once past). */
export const daysUntil = (date: string, today: string): number =>
  Math.round((fromIso(date).getTime() - fromIso(today).getTime()) / 86_400_000);

/** An intention is due for review on or after its review date (or period end), while active. */
export function reviewDue(i: Intention, today: string): boolean {
  if (i.status !== 'active') return false;
  const on = i.reviewOn ?? i.endsOn;
  return !!on && on <= today;
}

/* ---------- Lifecycle ---------- */

/** What the member can do with an intention in each status; mirrors the database's rules. */
export function allowedActions(status: Status): Action[] {
  switch (status) {
    case 'active': return ['edited', 'paused', 'continued', 'revised', 'reviewed', 'completed', 'released'];
    case 'paused': return ['edited', 'resumed', 'revised', 'completed', 'released'];
    default: return [];
  }
}

export function statusAfter(status: Status, action: Action): Status {
  switch (action) {
    case 'paused': return 'paused';
    case 'resumed': return 'active';
    case 'completed': return 'completed';
    case 'released': return 'released';
    default: return status;
  }
}

/* ---------- Connections ---------- */

/** A reading on screen that may connect with an intention. */
export interface Candidate { ref: ReadingRef; themes: Theme[] }

export interface Connection { intention: Intention; candidate: Candidate; shared: Theme[] }

/**
 * Active intentions that share a theme with a reading, leaving out readings the member already
 * linked or dismissed for that intention. Paused and closed intentions suggest nothing.
 */
export function connectionsFor(intentions: Intention[], candidate: Candidate): Connection[] {
  const key = refKey(candidate.ref);
  return intentions
    .filter(i => i.status === 'active' && !i.links.some(l => l.key === key))
    .map(i => ({ intention: i, candidate, shared: i.themes.filter(t => candidate.themes.includes(t)) }))
    .filter(c => c.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length);
}

/** The intentions a reading is already linked to (saved, not dismissed). */
export const linkedTo = (intentions: Intention[], ref: ReadingRef): Intention[] => {
  const key = refKey(ref);
  return intentions.filter(i => i.links.some(l => l.key === key && l.state === 'saved'));
};

/* ---------- Timeline ---------- */

export type TimelineItem =
  | { kind: 'history'; at: string; item: HistoryItem }
  | { kind: 'link'; at: string; link: IntentionLink }
  | { kind: 'upcoming'; at: string; what: 'review' | 'end' };

/** History, saved links and upcoming dates, oldest first; dismissed suggestions are left out. */
export function timeline(i: Intention, today: string): TimelineItem[] {
  const items: TimelineItem[] = [
    ...i.history.map(h => ({ kind: 'history' as const, at: h.at, item: h })),
    ...i.links.filter(l => l.state === 'saved').map(l => ({ kind: 'link' as const, at: l.createdAt, link: l })),
  ];
  if (i.status === 'active' || i.status === 'paused') {
    if (i.reviewOn && i.reviewOn >= today) items.push({ kind: 'upcoming', at: `${i.reviewOn}T23:59:59`, what: 'review' });
    if (i.endsOn && i.endsOn >= today && i.endsOn !== i.reviewOn) items.push({ kind: 'upcoming', at: `${i.endsOn}T23:59:58`, what: 'end' });
  }
  return items.sort((a, b) => a.at.localeCompare(b.at));
}

/** Calendar marks for a local date: an intention starts, its period ends or its review is due. */
export function dayMarks(intentions: Intention[], date: string): { intention: Intention; what: 'start' | 'end' | 'review' }[] {
  const out: { intention: Intention; what: 'start' | 'end' | 'review' }[] = [];
  for (const i of intentions) {
    if (i.status === 'completed' || i.status === 'released') continue;
    if (i.startsOn === date) out.push({ intention: i, what: 'start' });
    if (i.endsOn === date) out.push({ intention: i, what: 'end' });
    if (i.reviewOn === date && i.reviewOn !== i.endsOn) out.push({ intention: i, what: 'review' });
  }
  return out;
}

/** Counts for a period's look back, from recorded history only. */
export function summary(intentions: Intention[], from: string, to: string): { set: number; continued: number; completed: number; released: number; themes: Theme[] } {
  const inRange = (at: string) => localDay(at) >= from && localDay(at) <= to;
  const count = (a: Action) => intentions.reduce((n, i) => n + i.history.filter(h => h.action === a && inRange(h.at)).length, 0);
  const tally = new Map<Theme, number>();
  for (const i of intentions) for (const l of i.links) if (l.state === 'saved' && inRange(l.createdAt)) for (const t of l.themes) tally.set(t, (tally.get(t) ?? 0) + 1);
  return {
    set: count('created'), continued: count('continued'), completed: count('completed'), released: count('released'),
    themes: [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t]) => t),
  };
}

/** Normalizes an intention read from device storage. */
export function normalizeIntention(v: unknown): Intention | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Partial<Intention>;
  if (typeof r.id !== 'string' || typeof r.statement !== 'string' || typeof r.startsOn !== 'string') return null;
  if (!DURATIONS.includes(r.duration as Duration) || !['active', 'paused', 'completed', 'released'].includes(r.status as string)) return null;
  return {
    id: r.id, statement: r.statement, description: typeof r.description === 'string' ? r.description : null,
    themes: Array.isArray(r.themes) ? r.themes.filter(isTheme) : [], origin: isRef(r.origin) ? r.origin : null,
    duration: r.duration as Duration, startsOn: r.startsOn, endsOn: r.endsOn ?? null, reviewOn: r.reviewOn ?? null,
    status: r.status as Status, notify: r.notify !== false, createdAt: r.createdAt ?? new Date().toISOString(),
    updatedAt: r.updatedAt ?? r.createdAt ?? new Date().toISOString(), closedAt: r.closedAt ?? null,
    history: Array.isArray(r.history) ? r.history : [], links: Array.isArray(r.links) ? r.links.filter(l => l && isRef(l.ref)) : [],
  };
}

/** Today's local date. */
export const todayIso = (now: Date): string => isoDate(now);
/** The member's local date of a date or a server timestamp (timestamps are stored in UTC). */
export const localDay = (at: string): string => (at.length > 10 ? isoDate(new Date(at)) : at);
export const startOf = (iso: string): Date => fromIso(iso);
