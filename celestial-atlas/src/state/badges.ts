// Badges: small marks for activity in the app. Pure rules, no storage.
//
// Nothing is ever taken away: there are no streaks to break and no counters that
// go down. Moon phases come from astronomy-engine (via the engine), never from text.
import { DateTime } from 'luxon';
import { nextMoonPhase } from '../engine/ephemeris';

export const BADGE_IDS = [
  'first_light', 'seven_dawns', 'first_entry', 'every_lens', 'daily_draw',
  'major_arcana', 'new_moon', 'full_moon', 'solar_return',
] as const;
export type BadgeId = (typeof BADGE_IDS)[number];

/** How the Badges screen groups the badges, in order. */
export const BADGE_GROUPS = [
  { id: 'practice', badges: ['first_light', 'seven_dawns'] },
  { id: 'journal', badges: ['first_entry', 'every_lens'] },
  { id: 'tarot', badges: ['daily_draw', 'major_arcana'] },
  { id: 'sky', badges: ['new_moon', 'full_moon', 'solar_return'] },
] as const satisfies readonly { id: string; badges: readonly BadgeId[] }[];
export type BadgeGroupId = (typeof BADGE_GROUPS)[number]['id'];

/** Icon and colour keys an event badge may use (the database refuses others). */
export const EVENT_ICONS = ['star', 'moon', 'sun', 'eclipse', 'comet', 'planet', 'gift', 'heart', 'flag', 'sparkles'] as const;
export const SHIELD_COLORS = ['gold', 'violet', 'teal', 'rose', 'blue', 'green'] as const;
export type EventIcon = (typeof EVENT_ICONS)[number];
export type ShieldColor = (typeof SHIELD_COLORS)[number];

/** A special-event badge, unlocked with a code checked on the server. */
export interface EventBadge {
  id: string;
  /** Name and one-line description by language code (en, es, fr, de). */
  names: Record<string, string>;
  blurbs: Record<string, string>;
  icon: EventIcon;
  color: ShieldColor;
  earnedAt: string;
}

/** Days the app must be opened (not necessarily in a row) for Seven Dawns. */
export const DAWNS_NEEDED = 7;
/** Journal sources for Every Lens: Today, Stars, Numbers and Tarot (all on the free plan). */
export const LENS_KINDS = ['card_of_day', 'horoscope', 'numerology', 'tarot'] as const;
export const MAJORS = 22;
/** Solar Return: opening the app within this many days of the birthday. */
export const BIRTHDAY_WINDOW_DAYS = 3;

export interface BadgeState {
  /** Badge → ISO time it was earned. */
  earned: Partial<Record<BadgeId, string>>;
  /** Distinct days the app was opened. */
  checkInDays: number;
  /** Local date (YYYY-MM-DD) of the last day counted. */
  lastCheckIn: string | null;
  /** Major Arcana numbers drawn at least once, 0–21. */
  majors: number[];
  /** Journal entry types saved at least once (account codes such as "tarot"). */
  kinds: string[];
  /** Special-event badges unlocked with a code (the server's copy is the record). */
  events: EventBadge[];
}

export const EMPTY_BADGES: BadgeState = { earned: {}, checkInDays: 0, lastCheckIn: null, majors: [], kinds: [], events: [] };

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
function textMap(v: unknown, max: number): Record<string, string> | null {
  if (!v || typeof v !== 'object') return null;
  const out: Record<string, string> = {};
  for (const [k, t] of Object.entries(v)) if (/^[a-z]{2}$/.test(k) && isText(t, max)) out[k] = t;
  return out.en ? out : null;
}

/** Check an event badge from the server or from storage; anything malformed is dropped. */
export function normalizeEvent(raw: unknown): EventBadge | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const names = textMap(r.names, 40);
  const blurbs = textMap(r.blurbs, 160);
  const earnedAt = r.earnedAt ?? r.earned_at;
  if (typeof r.id !== 'string' || !/^[a-z][a-z0-9_]{1,39}$/.test(r.id) || !names || !blurbs) return null;
  if (!(EVENT_ICONS as readonly unknown[]).includes(r.icon) || !(SHIELD_COLORS as readonly unknown[]).includes(r.color)) return null;
  if (typeof earnedAt !== 'string' || Number.isNaN(Date.parse(earnedAt))) return null;
  return { id: r.id, names, blurbs, icon: r.icon as EventIcon, color: r.color as ShieldColor, earnedAt };
}

/** Event badges by id, earliest earning kept, oldest first. */
function mergeEvents(...lists: EventBadge[][]): EventBadge[] {
  const byId = new Map<string, EventBadge>();
  for (const e of lists.flat()) {
    const had = byId.get(e.id);
    if (!had || Date.parse(e.earnedAt) < Date.parse(had.earnedAt)) byId.set(e.id, e);
  }
  return [...byId.values()].sort((a, b) => Date.parse(a.earnedAt) - Date.parse(b.earnedAt));
}

/** Add an event badge just unlocked with a code. */
export function addEvent(state: BadgeState, event: EventBadge): BadgeState {
  if (state.events.some(e => e.id === event.id)) return state;
  return { ...state, events: mergeEvents(state.events, [event]) };
}

/** An event badge's text in `locale`, falling back to English. */
export function eventText(map: Record<string, string>, locale: string): string {
  return map[locale] ?? map.en;
}

export interface BadgeUpdate {
  state: BadgeState;
  /** Badges earned by this update, in BADGE_IDS order. */
  newly: BadgeId[];
}

const isBadge = (id: string): id is BadgeId => (BADGE_IDS as readonly string[]).includes(id);

/** Repair a stored value: unknown badges, bad numbers and duplicates are dropped. */
export function normalizeBadges(raw: unknown): BadgeState {
  if (!raw || typeof raw !== 'object') return EMPTY_BADGES;
  const r = raw as Partial<BadgeState>;
  const earned: BadgeState['earned'] = {};
  for (const [k, v] of Object.entries(r.earned ?? {})) if (isBadge(k) && typeof v === 'string') earned[k] = v;
  const days = Number.isInteger(r.checkInDays) && (r.checkInDays as number) > 0 ? (r.checkInDays as number) : 0;
  const last = typeof r.lastCheckIn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.lastCheckIn) ? r.lastCheckIn : null;
  const majors = [...new Set((r.majors ?? []).filter(n => Number.isInteger(n) && n >= 0 && n < MAJORS))].sort((a, b) => a - b);
  const kinds = [...new Set((r.kinds ?? []).filter(k => typeof k === 'string'))].sort();
  const events = mergeEvents((Array.isArray(r.events) ? r.events : []).map(normalizeEvent).filter((e): e is EventBadge => !!e));
  return { earned, checkInDays: days, lastCheckIn: last, majors, kinds, events };
}

function award(state: BadgeState, ids: BadgeId[], at: Date): BadgeUpdate {
  const newly = BADGE_IDS.filter(id => ids.includes(id) && !state.earned[id]);
  if (!newly.length) return { state, newly };
  const earned = { ...state.earned };
  for (const id of newly) earned[id] = at.toISOString();
  return { state: { ...state, earned }, newly };
}

/** The local calendar date of `at` in `zone`, as YYYY-MM-DD. */
export function localDay(at: Date, zone: string): string {
  return DateTime.fromJSDate(at, { zone }).toISODate() ?? DateTime.fromJSDate(at).toISODate()!;
}

/** Whether a Moon phase (0 New, 180 Full) falls on the local calendar day `day` in `zone`. */
export function moonPhaseOnDay(targetDeg: 0 | 180, day: string, zone: string): boolean {
  const start = DateTime.fromISO(day, { zone }).startOf('day');
  const end = start.plus({ days: 1 });
  const hit = nextMoonPhase(targetDeg, start.toJSDate(), end.diff(start, 'days').days);
  return hit !== null && hit.getTime() < end.toMillis();
}

/** Whether `day` is within BIRTHDAY_WINDOW_DAYS of the birthday in `birthDate` (YYYY-MM-DD). */
export function nearBirthday(day: string, birthDate: string): boolean {
  const d = DateTime.fromISO(day, { zone: 'utc' });
  const b = DateTime.fromISO(birthDate, { zone: 'utc' });
  if (!d.isValid || !b.isValid) return false;
  for (const year of [d.year - 1, d.year, d.year + 1]) {
    // 29 February falls on 28 February in other years.
    const leapless = b.month === 2 && b.day === 29 && !DateTime.utc(year, 1, 1).isInLeapYear;
    const birthday = DateTime.utc(year, b.month, leapless ? 28 : b.day);
    if (Math.abs(d.diff(birthday, 'days').days) <= BIRTHDAY_WINDOW_DAYS) return true;
  }
  return false;
}

/**
 * The member opened the app. Counts a new day once per local date, then checks the day badges.
 * `birthDate` is the profile's YYYY-MM-DD; it is used here and never stored with the badges.
 */
export function checkIn(state: BadgeState, at: Date, zone: string, birthDate: string | null): BadgeUpdate {
  const day = localDay(at, zone);
  const isNewDay = state.lastCheckIn !== day;
  const next: BadgeState = isNewDay ? { ...state, checkInDays: state.checkInDays + 1, lastCheckIn: day } : state;
  const ids: BadgeId[] = ['first_light'];
  if (next.checkInDays >= DAWNS_NEEDED) ids.push('seven_dawns');
  if (!state.earned.new_moon && moonPhaseOnDay(0, day, zone)) ids.push('new_moon');
  if (!state.earned.full_moon && moonPhaseOnDay(180, day, zone)) ids.push('full_moon');
  if (birthDate && nearBirthday(day, birthDate)) ids.push('solar_return');
  const out = award(next, ids, at);
  return { state: out.state, newly: out.newly };
}

/** A tarot reading was drawn. `cardIds` are tarot card ids such as "major-0" or "cups-3". */
export function recordDraw(state: BadgeState, cardIds: string[], at: Date): BadgeUpdate {
  const drawnMajors = cardIds.map(id => /^major-(\d{1,2})$/.exec(id)).filter(Boolean).map(m => Number(m![1])).filter(n => n < MAJORS);
  const majors = [...new Set([...state.majors, ...drawnMajors])].sort((a, b) => a - b);
  const next = majors.length === state.majors.length ? state : { ...state, majors };
  const ids: BadgeId[] = ['daily_draw'];
  if (majors.length >= MAJORS) ids.push('major_arcana');
  return award(next, ids, at);
}

/** A journal entry was saved. `kind` is the account entry type, such as "horoscope". */
export function recordEntry(state: BadgeState, kind: string, at: Date): BadgeUpdate {
  const kinds = state.kinds.includes(kind) ? state.kinds : [...state.kinds, kind].sort();
  const next = kinds === state.kinds ? state : { ...state, kinds };
  const ids: BadgeId[] = ['first_entry'];
  if (LENS_KINDS.every(k => kinds.includes(k))) ids.push('every_lens');
  return award(next, ids, at);
}

/** Combine two copies (device and account): every badge kept at its earliest time, progress at its furthest. */
export function mergeBadges(a: BadgeState, b: BadgeState): BadgeState {
  const earned: BadgeState['earned'] = { ...a.earned };
  for (const id of BADGE_IDS) {
    const t = b.earned[id];
    if (t && (!earned[id] || Date.parse(t) < Date.parse(earned[id]!))) earned[id] = t;
  }
  const last = [a.lastCheckIn, b.lastCheckIn].filter((d): d is string => !!d).sort().pop() ?? null;
  return {
    earned,
    checkInDays: Math.max(a.checkInDays, b.checkInDays),
    lastCheckIn: last,
    majors: [...new Set([...a.majors, ...b.majors])].sort((x, y) => x - y),
    kinds: [...new Set([...a.kinds, ...b.kinds])].sort(),
    events: mergeEvents(a.events ?? [], b.events ?? []),
  };
}

export interface BadgeProgress {
  done: number;
  total: number;
}

/** Progress toward the badges that take more than one step. */
export function progressOf(state: BadgeState, id: BadgeId): BadgeProgress | null {
  switch (id) {
    case 'seven_dawns': return { done: Math.min(state.checkInDays, DAWNS_NEEDED), total: DAWNS_NEEDED };
    case 'every_lens': return { done: LENS_KINDS.filter(k => state.kinds.includes(k)).length, total: LENS_KINDS.length };
    case 'major_arcana': return { done: state.majors.length, total: MAJORS };
    default: return null;
  }
}
