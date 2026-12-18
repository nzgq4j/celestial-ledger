// Badges: small marks for activity in the app. Pure rules, no storage.
//
// Nothing is ever taken away: there are no streaks to break and no counters that
// go down. Moon phases come from astronomy-engine (via the engine), never from text.
import { DateTime } from 'luxon';
import { dayPillar, lunarNewYear } from '../engine/eastern';
import { longitude, mercuryStationsBetween, nextEclipses, nextMoonPhase, seasonTimes } from '../engine/ephemeris';

export const BADGE_IDS = [
  'first_light', 'seven_dawns', 'first_entry', 'every_lens', 'daily_draw',
  'major_arcana', 'new_moon', 'full_moon', 'solar_return',
  'march_equinox', 'june_solstice', 'september_equinox', 'december_solstice', 'wheel_of_year',
  'eclipse_witness', 'mercury_station', 'twelve_seasons',
  'lunar_new_year', 'twelve_animals',
  'four_suits', 'whole_deck',
  'chart_explorer', 'core_numbers', 'personal_cycles',
  'first_article', 'student_of_sky',
  'second_look', 'year_in_atlas',
] as const;
export type BadgeId = (typeof BADGE_IDS)[number];

/** How the Badges screen groups the badges, in order. */
export const BADGE_GROUPS = [
  { id: 'practice', badges: ['first_light', 'seven_dawns'] },
  { id: 'journal', badges: ['first_entry', 'every_lens'] },
  { id: 'tarot', badges: ['daily_draw', 'major_arcana', 'four_suits', 'whole_deck'] },
  { id: 'sky', badges: ['new_moon', 'full_moon', 'solar_return'] },
  {
    id: 'calendar',
    badges: ['march_equinox', 'june_solstice', 'september_equinox', 'december_solstice', 'wheel_of_year', 'eclipse_witness', 'mercury_station', 'twelve_seasons'],
  },
  { id: 'eastern', badges: ['lunar_new_year', 'twelve_animals'] },
  { id: 'explore', badges: ['chart_explorer', 'core_numbers', 'personal_cycles'] },
  { id: 'reading', badges: ['first_article', 'student_of_sky'] },
  { id: 'reflection', badges: ['second_look', 'year_in_atlas'] },
] as const satisfies readonly { id: string; badges: readonly BadgeId[] }[];
export type BadgeGroupId = (typeof BADGE_GROUPS)[number]['id'];

import { EVENT_ICONS, SHIELD_COLORS, type EventIcon, type ShieldColor } from '../ui/shieldArt';
export { EVENT_ICONS, SHIELD_COLORS, type EventIcon, type ShieldColor };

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
/** The seasonal turning points, in calendar order, for Wheel of the Year. */
export const SEASON_BADGES = ['march_equinox', 'june_solstice', 'september_equinox', 'december_solstice'] as const;
export const SUITS = ['wands', 'cups', 'swords', 'pentacles'] as const;
/** Cards in the full deck: 22 Major Arcana and 56 Minor Arcana. */
export const DECK_SIZE = 78;
/** Stars sections for Chart Explorer (all on the free plan). */
export const STARS_SECTIONS = ['horoscope', 'chart', 'transits', 'compat'] as const;
export type StarsSection = (typeof STARS_SECTIONS)[number];
/** Core numbers for Core Numbers. Expression, Soul Urge and Personality need a name on the chart. */
export const CORE_NUMBERS = ['lifePath', 'expression', 'soulUrge', 'personality', 'birthday'] as const;
export type CoreNumber = (typeof CORE_NUMBERS)[number];
/** Reading Room categories (pillar ids 1 to 10) for Student of the Sky. */
export const PILLAR_COUNT = 10;
/** Second Look: reopening a journal entry at least this many days after it was saved. */
export const SECOND_LOOK_DAYS = 30;
/** Levels, named for the Moon's phases, by how many badge groups have at least one badge. */
export const LEVELS = [
  { id: 'new', groups: 0 },
  { id: 'crescent', groups: 2 },
  { id: 'firstQuarter', groups: 4 },
  { id: 'gibbous', groups: 6 },
  { id: 'full', groups: BADGE_GROUPS.length },
] as const;
export type LevelId = (typeof LEVELS)[number]['id'];

const CARD_ID = /^(major-(\d|1\d|2[01])|(wands|cups|swords|pentacles)-(\d|1[0-3]))$/;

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
  /** Sun-sign seasons (0 Aries to 11 Pisces) in which the app was opened. */
  seasons: number[];
  /** Day animals (0 Rat to 11 Pig) of days the app was opened. */
  animals: number[];
  /** Tarot card ids drawn at least once, such as "major-0" or "cups-3". */
  cards: string[];
  /** Stars sections opened at least once. */
  sections: StarsSection[];
  /** Core numbers viewed at least once. */
  numbers: CoreNumber[];
  /** Reading Room categories (pillar ids) with an article read to the end. */
  pillars: number[];
}

export const EMPTY_BADGES: BadgeState = {
  earned: {}, checkInDays: 0, lastCheckIn: null, majors: [], kinds: [], events: [],
  seasons: [], animals: [], cards: [], sections: [], numbers: [], pillars: [],
};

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
  return {
    earned, checkInDays: days, lastCheckIn: last, majors, kinds, events,
    seasons: intSet(r.seasons, 0, 11), animals: intSet(r.animals, 0, 11),
    cards: textSet(r.cards, id => CARD_ID.test(id)),
    sections: textSet(r.sections, (k): k is StarsSection => (STARS_SECTIONS as readonly string[]).includes(k)) as StarsSection[],
    numbers: textSet(r.numbers, (k): k is CoreNumber => (CORE_NUMBERS as readonly string[]).includes(k)) as CoreNumber[],
    pillars: intSet(r.pillars, 1, PILLAR_COUNT),
  };
}

/** Distinct whole numbers from `min` to `max`, sorted; anything else dropped. */
function intSet(v: unknown, min: number, max: number): number[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= min && n <= max))].sort((a, b) => a - b);
}
/** Distinct strings that pass `ok`, sorted; anything else dropped. */
function textSet(v: unknown, ok: (k: string) => boolean): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((k): k is string => typeof k === 'string' && ok(k)))].sort();
}
const unionNum = (a: number[], b: number[]) => [...new Set([...a, ...b])].sort((x, y) => x - y);
const unionText = <T extends string>(a: T[], b: T[]) => [...new Set([...a, ...b])].sort() as T[];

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

  // The sky's calendar: each search runs only while its badge is still to be earned.
  const start = DateTime.fromISO(day, { zone }).startOf('day');
  const from = start.toJSDate(), to = start.plus({ days: 1 }).toJSDate();
  const inDay = (t: Date) => t >= from && t < to;
  const earnedSoFar = (id: BadgeId) => !!state.earned[id] || ids.includes(id);
  if (SEASON_BADGES.some(id => !state.earned[id])) {
    for (const year of new Set([from.getUTCFullYear(), to.getUTCFullYear()])) {
      const t = seasonTimes(year);
      if (inDay(t.march)) ids.push('march_equinox');
      if (inDay(t.june)) ids.push('june_solstice');
      if (inDay(t.september)) ids.push('september_equinox');
      if (inDay(t.december)) ids.push('december_solstice');
    }
  }
  if (SEASON_BADGES.every(earnedSoFar)) ids.push('wheel_of_year');
  if (!state.earned.eclipse_witness) {
    const e = nextEclipses(from);
    if (inDay(e.lunar) || inDay(e.solar)) ids.push('eclipse_witness');
  }
  if (!state.earned.mercury_station && mercuryStationsBetween(from, to)) ids.push('mercury_station');

  // The Sun's sign at midday, and the day's animal in the sixty-day cycle.
  const sunSign = Math.floor(longitude('sun', start.plus({ hours: 12 }).toJSDate()) / 30) % 12;
  const seasons = state.seasons.includes(sunSign) ? state.seasons : unionNum(state.seasons, [sunSign]);
  const animal = dayPillar(day).branch;
  const animals = state.animals.includes(animal) ? state.animals : unionNum(state.animals, [animal]);
  const counted: BadgeState = seasons === state.seasons && animals === state.animals ? next : { ...next, seasons, animals };
  if (counted.seasons.length >= 12) ids.push('twelve_seasons');
  if (counted.animals.length >= 12) ids.push('twelve_animals');
  if (day === lunarNewYear(Number(day.slice(0, 4)))) ids.push('lunar_new_year');

  // A year since First Light, the first day the app was opened.
  const firstLight = state.earned.first_light;
  if (firstLight && day >= DateTime.fromISO(localDay(new Date(firstLight), zone)).plus({ years: 1 }).toISODate()!) ids.push('year_in_atlas');

  const out = award(counted, ids, at);
  return { state: out.state, newly: out.newly };
}

/** A tarot reading was drawn. `cardIds` are tarot card ids such as "major-0" or "cups-3". */
export function recordDraw(state: BadgeState, cardIds: string[], at: Date): BadgeUpdate {
  const drawnMajors = cardIds.map(id => /^major-(\d{1,2})$/.exec(id)).filter(Boolean).map(m => Number(m![1])).filter(n => n < MAJORS);
  const majors = [...new Set([...state.majors, ...drawnMajors])].sort((a, b) => a - b);
  const next = majors.length === state.majors.length ? state : { ...state, majors };
  const drawn = cardIds.filter(id => CARD_ID.test(id));
  const cards = drawn.every(id => state.cards.includes(id)) ? state.cards : unionText(state.cards, drawn);
  const counted = cards === state.cards ? next : { ...next, cards };
  const ids: BadgeId[] = ['daily_draw'];
  if (majors.length >= MAJORS) ids.push('major_arcana');
  if (SUITS.every(suit => cards.some(id => id.startsWith(`${suit}-`)))) ids.push('four_suits');
  if (cards.length >= DECK_SIZE) ids.push('whole_deck');
  return award(counted, ids, at);
}

/** A Stars section was opened. */
export function recordStarsSection(state: BadgeState, section: StarsSection, at: Date): BadgeUpdate {
  const sections = state.sections.includes(section) ? state.sections : unionText(state.sections, [section]);
  const next = sections === state.sections ? state : { ...state, sections };
  return award(next, STARS_SECTIONS.every(k => sections.includes(k)) ? ['chart_explorer'] : [], at);
}

/** A core number was viewed on the Numbers page. */
export function recordCoreNumber(state: BadgeState, key: CoreNumber, at: Date): BadgeUpdate {
  const numbers = state.numbers.includes(key) ? state.numbers : unionText(state.numbers, [key]);
  const next = numbers === state.numbers ? state : { ...state, numbers };
  return award(next, CORE_NUMBERS.every(k => numbers.includes(k)) ? ['core_numbers'] : [], at);
}

/** The personal cycles (year, month and day) were viewed on the Numbers page. */
export function recordCycles(state: BadgeState, at: Date): BadgeUpdate {
  return award(state, ['personal_cycles'], at);
}

/** A Reading Room article was read to the end. `pillar` is its category id (1 to 10). */
export function recordArticle(state: BadgeState, pillar: number, at: Date): BadgeUpdate {
  const ok = Number.isInteger(pillar) && pillar >= 1 && pillar <= PILLAR_COUNT;
  const pillars = !ok || state.pillars.includes(pillar) ? state.pillars : unionNum(state.pillars, [pillar]);
  const next = pillars === state.pillars ? state : { ...state, pillars };
  const ids: BadgeId[] = ['first_article'];
  if (pillars.length >= PILLAR_COUNT) ids.push('student_of_sky');
  return award(next, ids, at);
}

/** A saved journal entry was reopened. `savedAt` is when it was saved (ISO). */
export function recordRevisit(state: BadgeState, savedAt: string, at: Date): BadgeUpdate {
  const saved = Date.parse(savedAt);
  const days = (at.getTime() - saved) / 86_400_000;
  return award(state, Number.isFinite(days) && days >= SECOND_LOOK_DAYS ? ['second_look'] : [], at);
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
    seasons: unionNum(a.seasons ?? [], b.seasons ?? []),
    animals: unionNum(a.animals ?? [], b.animals ?? []),
    cards: unionText(a.cards ?? [], b.cards ?? []),
    sections: unionText(a.sections ?? [], b.sections ?? []),
    numbers: unionText(a.numbers ?? [], b.numbers ?? []),
    pillars: unionNum(a.pillars ?? [], b.pillars ?? []),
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
    case 'four_suits': return { done: SUITS.filter(suit => state.cards.some(id => id.startsWith(`${suit}-`))).length, total: SUITS.length };
    case 'whole_deck': return { done: state.cards.length, total: DECK_SIZE };
    case 'wheel_of_year': return { done: SEASON_BADGES.filter(id => state.earned[id]).length, total: SEASON_BADGES.length };
    case 'twelve_seasons': return { done: state.seasons.length, total: 12 };
    case 'twelve_animals': return { done: state.animals.length, total: 12 };
    case 'chart_explorer': return { done: state.sections.length, total: STARS_SECTIONS.length };
    case 'core_numbers': return { done: state.numbers.length, total: CORE_NUMBERS.length };
    case 'student_of_sky': return { done: state.pillars.length, total: PILLAR_COUNT };
    default: return null;
  }
}

export interface Level {
  id: LevelId;
  /** 0 (New Moon) to 4 (Full Moon). */
  index: number;
  /** Badge groups with at least one badge earned. */
  groups: number;
  /** Groups needed for the next level, or null at Full Moon. */
  next: number | null;
}

/** The member's level: it depends on how many groups they have explored, never on daily use, and never goes down. */
export function levelOf(state: BadgeState): Level {
  const groups = BADGE_GROUPS.filter(g => (g.badges as readonly BadgeId[]).some(id => state.earned[id])).length;
  let index = 0;
  LEVELS.forEach((l, i) => { if (groups >= l.groups) index = i; });
  const following = LEVELS[index + 1];
  return { id: LEVELS[index].id, index, groups, next: following ? following.groups : null };
}
