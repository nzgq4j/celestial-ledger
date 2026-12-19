// Your Moon and the Zodiac Wheel (docs/adr/0003-moon-cycle-and-zodiac-wheel.md). Pure rules, no storage.
//
// Each local day the app is opened, the member's Moon gains a night. Each whole day without a visit
// costs a night. At 28 nights the Moon is Full: it lights a constellation on the Zodiac Wheel and stays
// Full for 7 days whatever happens, then a new Moon begins. Sky Tasks, one per quarter of the real Moon,
// light stars in the constellation of the Sun's current sign.
//
// For a signed-in member the server applies these same rules with its own clock (public.atlas_moon_checkin
// and public.atlas_moon_task); the device copy here is used only while signed out.
import { DateTime } from 'luxon';
import { longitude, nextMoonPhase } from '../engine/ephemeris';

export const NIGHTS_TO_FULL = 28;
export const FULL_HOLD_DAYS = 7;
export const SIGNS = 12;
/** Stars in each constellation, one per quarter of the lunar month. */
export const STARS_PER_SIGN = 4;
/** Sky Tasks open when the Moon first reaches First Quarter. */
export const TASKS_OPEN_AT = 9;
/** Sky Task windows are accepted for this many days after the quarter began. */
export const WINDOW_DAYS = 9;

/** The eight stages of the Moon, by the first night of each. */
export const STAGES = [
  { id: 'new', from: 0 },
  { id: 'firstLight', from: 1 },
  { id: 'crescent', from: 5 },
  { id: 'firstQuarter', from: 9 },
  { id: 'gibbous', from: 13 },
  { id: 'bright', from: 17 },
  { id: 'nearlyFull', from: 21 },
  { id: 'full', from: NIGHTS_TO_FULL },
] as const;
export type StageId = (typeof STAGES)[number]['id'];

export const TASKS = ['intention_set', 'intention_review', 'tarot_journal', 'article', 'transits', 'cycles', 'revisit'] as const;
export type SkyTask = (typeof TASKS)[number];
export const isSkyTask = (t: unknown): t is SkyTask => typeof t === 'string' && (TASKS as readonly string[]).includes(t);

/** Tasks that suit each quarter: 0 New Moon, 1 First Quarter, 2 Full Moon, 3 Last Quarter. */
export const QUARTER_TASKS: Record<0 | 1 | 2 | 3, readonly SkyTask[]> = {
  0: ['intention_set', 'tarot_journal', 'transits'],
  1: ['tarot_journal', 'cycles', 'transits', 'article'],
  2: ['intention_review', 'revisit', 'tarot_journal'],
  3: ['article', 'revisit', 'cycles'],
};

export interface MoonState {
  /** 0 to 28. */
  nights: number;
  /** Local date (YYYY-MM-DD) of the last night credited. */
  lastDay: string | null;
  /** While Full: the last local date of the hold. */
  fullUntil: string | null;
  /** Signs lit on the current Wheel (0 Aries to 11 Pisces), in the order they were lit. */
  signs: number[];
  /** Complete Wheels. */
  rounds: number;
  /** Stars lit in each sign's constellation on the current Wheel, 0 to STARS_PER_SIGN. */
  stars: number[];
  /** The Sky Task window ("YYYY-MM-DD:q") whose task is done. */
  taskWindow: string | null;
  /** Every Sky Task done at least once. */
  tasksDone: SkyTask[];
  /** Whether Sky Tasks are open (the Moon has reached First Quarter at least once). */
  tasksOpen: boolean;
  /** Device only: the highest stage whose passage has been shown in this cycle. */
  shown: number;
}

export const EMPTY_MOON: MoonState = {
  nights: 0, lastDay: null, fullUntil: null, signs: [], rounds: 0,
  stars: Array(SIGNS).fill(0), taskWindow: null, tasksDone: [], tasksOpen: false, shown: 0,
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const WINDOW = /^\d{4}-\d{2}-\d{2}:[0-3]$/;
const int = (v: unknown, min: number, max: number, d: number) => (Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : d);

/** Repair a stored or server value; anything malformed falls back to its empty value. */
export function normalizeMoon(raw: unknown): MoonState {
  if (!raw || typeof raw !== 'object') return EMPTY_MOON;
  const r = raw as Record<string, unknown>;
  const signs = Array.isArray(r.signs) ? [...new Set(r.signs.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < SIGNS))] : [];
  const stars = Array.from({ length: SIGNS }, (_, i) => int(Array.isArray(r.stars) ? r.stars[i] : 0, 0, STARS_PER_SIGN, 0));
  const tasksDone = Array.isArray(r.tasksDone) ? [...new Set(r.tasksDone.filter(isSkyTask))].sort() : [];
  return {
    nights: int(r.nights, 0, NIGHTS_TO_FULL, 0),
    lastDay: typeof r.lastDay === 'string' && DAY.test(r.lastDay) ? r.lastDay : null,
    fullUntil: typeof r.fullUntil === 'string' && DAY.test(r.fullUntil) ? r.fullUntil : null,
    signs, rounds: int(r.rounds, 0, 1000, 0), stars,
    taskWindow: typeof r.taskWindow === 'string' && WINDOW.test(r.taskWindow) ? r.taskWindow : null,
    tasksDone, tasksOpen: r.tasksOpen === true, shown: int(r.shown, 0, STAGES.length - 1, 0),
  };
}

/** The stage index (0 New Moon to 7 Full Moon) for a number of nights. */
export function stageIndex(nights: number): number {
  let i = 0;
  STAGES.forEach((s, k) => { if (nights >= s.from) i = k; });
  return i;
}

/** Whole days from `a` to `b` (YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round(DateTime.fromISO(b, { zone: 'utc' }).diff(DateTime.fromISO(a, { zone: 'utc' }), 'days').days);
}
const addDays = (day: string, n: number) => DateTime.fromISO(day, { zone: 'utc' }).plus({ days: n }).toISODate()!;

/** The Sun's tropical sign (0 Aries to 11 Pisces) at local noon of `day` in `zone`, from the engine. */
export function sunSignOn(day: string, zone: string): number {
  const noon = DateTime.fromISO(day, { zone }).set({ hour: 12 });
  return Math.floor(longitude('sun', noon.toJSDate()) / 30) % SIGNS;
}

/** Light `sign` on the Wheel, or the next unlit sign in zodiac order if it is already lit. */
export function lightSign(signs: number[], sign: number): number | null {
  for (let k = 0; k < SIGNS; k++) {
    const s = (sign + k) % SIGNS;
    if (!signs.includes(s)) return s;
  }
  return null;
}

export interface MoonUpdate {
  state: MoonState;
  /** Nights lost to missed days at this check-in. */
  lost: number;
  /** The sign lit by a Full Moon reached at this check-in. */
  lit: number | null;
  /** A Wheel was completed at this check-in. */
  wheel: boolean;
}

/** The member opened the app on local date `day`; `sign` is the Sun's sign that day. */
export function moonCheckIn(state: MoonState, day: string, sign: number): MoonUpdate {
  const none = { state, lost: 0, lit: null, wheel: false };
  if (state.lastDay && day <= state.lastDay) return none;
  // Full: the hold keeps the Moon Full; afterwards a new Moon begins with tonight.
  if (state.fullUntil) {
    if (day <= state.fullUntil) return { ...none, state: { ...state, lastDay: day } };
    return { ...none, state: { ...state, nights: 1, lastDay: day, fullUntil: null, shown: 0 } };
  }
  const missed = state.lastDay ? Math.max(daysBetween(state.lastDay, day) - 1, 0) : 0;
  const lost = Math.min(missed, state.nights);
  const nights = Math.min(state.nights - lost + 1, NIGHTS_TO_FULL);
  const tasksOpen = state.tasksOpen || nights >= TASKS_OPEN_AT;
  const shown = Math.min(state.shown, stageIndex(nights));
  if (nights < NIGHTS_TO_FULL) return { state: { ...state, nights, lastDay: day, tasksOpen, shown }, lost, lit: null, wheel: false };
  const lit = lightSign(state.signs, sign)!;
  let signs = [...state.signs, lit];
  let rounds = state.rounds;
  let stars = state.stars;
  const wheel = signs.length === SIGNS;
  if (wheel) { rounds += 1; signs = []; stars = Array(SIGNS).fill(0); }
  return {
    state: { ...state, nights, lastDay: day, fullUntil: addDays(day, FULL_HOLD_DAYS), signs, rounds, stars, tasksOpen, shown },
    lost, lit, wheel,
  };
}

export interface SkyWindow {
  /** 0 New Moon, 1 First Quarter, 2 Full Moon, 3 Last Quarter. */
  quarter: 0 | 1 | 2 | 3;
  start: Date;
  end: Date;
  /** "YYYY-MM-DD:q": the local date the quarter began and its number. */
  key: string;
}

/** The quarter of the real Moon that `at` falls in, from the engine. */
export function skyWindow(at: Date, zone: string): SkyWindow {
  const from = new Date(at.getTime() - 9 * 86_400_000);
  let best: { quarter: 0 | 1 | 2 | 3; start: Date } | null = null;
  // Each quarter comes once a lunar month (29.5 days), so each occurs at most once in these 9 days.
  for (const quarter of [0, 1, 2, 3] as const) {
    const t = nextMoonPhase(quarter * 90, from, 9);
    if (t && t <= at && (!best || t > best.start)) best = { quarter, start: t };
  }
  // Quarters are about 7.4 days apart, so one always began in the last 9 days.
  const b = best!;
  const next = (b.quarter + 1) % 4;
  const end = nextMoonPhase(next * 90, b.start, 10)!;
  const day = DateTime.fromJSDate(b.start, { zone }).toISODate()!;
  return { quarter: b.quarter, start: b.start, end, key: `${day}:${b.quarter}` };
}

export interface TaskContext {
  /** Badge groups with no badge yet, to favour tasks that open them. */
  unexplored: string[];
  /** The member has an active intention. */
  hasIntention: boolean;
  /** The member can set a new intention (a free account keeps one). Defaults to true. */
  canSetIntention?: boolean;
}

/** The badge group each task leads into. */
const TASK_GROUP: Record<SkyTask, string> = {
  intention_set: 'reflection', intention_review: 'reflection', tarot_journal: 'journal', article: 'reading',
  transits: 'explore', cycles: 'explore', revisit: 'reflection',
};

/** The Sky Task for a window: suited to the quarter, then new to the member, then toward an unexplored group. */
export function pickTask(window: SkyWindow, state: MoonState, ctx: TaskContext): SkyTask {
  let options = [...QUARTER_TASKS[window.quarter]];
  // An active intention is reviewed at the Full Moon; without one, the New Moon asks for one.
  const canSet = ctx.canSetIntention !== false;
  if (ctx.hasIntention || !canSet) options = options.filter(t => t !== 'intention_set');
  if (!ctx.hasIntention) options = options.filter(t => t !== 'intention_review');
  if (ctx.hasIntention && window.quarter === 2) return 'intention_review';
  if (!ctx.hasIntention && canSet && window.quarter === 0) return 'intention_set';
  const score = (t: SkyTask) => (state.tasksDone.includes(t) ? 0 : 2) + (ctx.unexplored.includes(TASK_GROUP[t]) ? 1 : 0);
  // Ties rotate with the window, so the same task does not repeat every month.
  const seed = [...window.key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return options
    .map((t, i) => ({ t, s: score(t), r: (i + seed) % options.length }))
    .sort((a, b) => b.s - a.s || a.r - b.r)[0].t;
}

/** A Sky Task was done in `window` on a day the Sun was in `sign`. One star per window. */
export function recordTask(state: MoonState, task: SkyTask, window: string, sign: number): MoonState {
  if (!state.tasksOpen || state.taskWindow === window || !WINDOW.test(window)) return state;
  const stars = state.stars.map((n, i) => (i === sign ? Math.min(n + 1, STARS_PER_SIGN) : n));
  const tasksDone = state.tasksDone.includes(task) ? state.tasksDone : [...state.tasksDone, task].sort();
  return { ...state, stars, taskWindow: window, tasksDone };
}

/** The lit fraction of the Moon's disc for a number of nights. */
export const litFraction = (nights: number) => Math.min(Math.max(nights / NIGHTS_TO_FULL, 0), 1);
