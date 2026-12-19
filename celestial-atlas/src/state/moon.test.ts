import { describe, expect, it } from 'vitest';
import { DateTime } from 'luxon';
import {
  EMPTY_MOON, FULL_HOLD_DAYS, NIGHTS_TO_FULL, QUARTER_TASKS, STARS_PER_SIGN, lightSign, moonCheckIn, normalizeMoon, pickTask,
  recordTask, skyWindow, stageIndex, sunSignOn, type MoonState,
} from './moon';
import { moonElongation } from '../engine/ephemeris';

const day = (n: number) => DateTime.utc(2027, 1, 1).plus({ days: n }).toISODate()!;
/** Open the app on each listed day offset, starting from `s`. */
function visit(s: MoonState, days: number[], sign = 3) {
  let state = s;
  const out = [];
  for (const d of days) { const u = moonCheckIn(state, day(d), sign); state = u.state; out.push(u); }
  return { state, out };
}
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

describe('Your Moon', () => {
  it('gains one night per local day, once a day', () => {
    const { state } = visit(EMPTY_MOON, [0, 0, 1, 1, 2]);
    expect(state.nights).toBe(3);
    expect(state.lastDay).toBe(day(2));
  });

  it('loses one night for each whole day missed, never below New Moon', () => {
    let { state } = visit(EMPTY_MOON, range(0, 10)); // 10 nights
    const u = moonCheckIn(state, day(13), 0); // missed days 10, 11, 12
    expect(u.lost).toBe(3);
    expect(u.state.nights).toBe(8);
    state = moonCheckIn(u.state, day(60), 0).state;
    expect(state.nights).toBe(1);
  });

  it('is Full after 28 nights in a row, lights a sign and holds for 7 days', () => {
    const { state, out } = visit(EMPTY_MOON, range(0, NIGHTS_TO_FULL), 4);
    expect(state.nights).toBe(NIGHTS_TO_FULL);
    expect(out[NIGHTS_TO_FULL - 1].lit).toBe(4);
    expect(state.signs).toEqual([4]);
    expect(state.fullUntil).toBe(day(NIGHTS_TO_FULL - 1 + FULL_HOLD_DAYS));
    // A missed week inside the hold costs nothing.
    const held = moonCheckIn(state, day(NIGHTS_TO_FULL - 1 + FULL_HOLD_DAYS), 4);
    expect(held.state.nights).toBe(NIGHTS_TO_FULL);
    // After the hold a new Moon begins with that night.
    const next = moonCheckIn(held.state, day(NIGHTS_TO_FULL + FULL_HOLD_DAYS + 3), 4);
    expect(next.state.nights).toBe(1);
    expect(next.state.fullUntil).toBeNull();
    expect(next.state.signs).toEqual([4]);
  });

  it('cannot reach Full with gaps that cost what they add', () => {
    // Every other day: +1, then -1 +1.
    const { state } = visit(EMPTY_MOON, range(0, 120).filter(n => n % 2 === 0));
    expect(state.nights).toBe(1);
  });

  it('lights the next unlit sign when the Sun\'s sign is already lit, and completes the Wheel at twelve', () => {
    expect(lightSign([4], 4)).toBe(5);
    expect(lightSign([11, 0], 11)).toBe(1);
    let s: MoonState = { ...EMPTY_MOON, signs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], stars: Array(12).fill(2), nights: 27, lastDay: day(0) };
    const u = moonCheckIn(s, day(1), 0);
    expect(u.lit).toBe(11);
    expect(u.wheel).toBe(true);
    s = u.state;
    expect(s.rounds).toBe(1);
    expect(s.signs).toEqual([]);
    expect(s.stars.every(n => n === 0)).toBe(true);
  });

  it('opens Sky Tasks at First Quarter and keeps them open', () => {
    let { state } = visit(EMPTY_MOON, range(0, 8));
    expect(state.tasksOpen).toBe(false);
    state = visit(state, [8]).state;
    expect(state.nights).toBe(9);
    expect(stageIndex(state.nights)).toBe(3);
    expect(state.tasksOpen).toBe(true);
    state = moonCheckIn(state, day(40), 0).state;
    expect(state.tasksOpen).toBe(true);
  });

  it('repairs stored values', () => {
    expect(normalizeMoon({ nights: 99, signs: [1, 1, 14], stars: [9, -1], tasksDone: ['article', 'x'], taskWindow: 'bad' }))
      .toMatchObject({ nights: 0, signs: [1], tasksDone: ['article'], taskWindow: null });
    expect(normalizeMoon({ stars: [9] }).stars[0]).toBe(0);
    expect(normalizeMoon(null)).toEqual(EMPTY_MOON);
  });
});

describe('Sky Tasks', () => {
  it('finds the current quarter of the real Moon', () => {
    for (let h = 0; h < 24 * 40; h += 37) {
      const at = new Date(Date.UTC(2027, 0, 1) + h * 3_600_000);
      const w = skyWindow(at, 'UTC');
      expect(w.start.getTime()).toBeLessThanOrEqual(at.getTime());
      expect(w.end.getTime()).toBeGreaterThan(at.getTime());
      const e = moonElongation(at);
      expect(Math.floor(e / 90)).toBe(w.quarter);
      expect(w.key).toMatch(/^\d{4}-\d{2}-\d{2}:[0-3]$/);
    }
  });

  it('chooses a task that suits the quarter, new to the member, and follows the intention', () => {
    const w = (q: 0 | 1 | 2 | 3) => ({ quarter: q, start: new Date(), end: new Date(), key: `2027-01-0${q + 1}:${q}` });
    expect(pickTask(w(0), EMPTY_MOON, { unexplored: [], hasIntention: false })).toBe('intention_set');
    expect(pickTask(w(2), EMPTY_MOON, { unexplored: [], hasIntention: true })).toBe('intention_review');
    // A free account that already keeps its one intention is not asked to set another.
    expect(pickTask(w(0), EMPTY_MOON, { unexplored: [], hasIntention: false, canSetIntention: false })).not.toBe('intention_set');
    const done: MoonState = { ...EMPTY_MOON, tasksDone: ['tarot_journal', 'cycles', 'transits'] };
    expect(pickTask(w(1), done, { unexplored: [], hasIntention: true })).toBe('article');
    for (const q of [0, 1, 2, 3] as const) {
      expect(QUARTER_TASKS[q]).toContain(pickTask(w(q), EMPTY_MOON, { unexplored: ['reading'], hasIntention: true }));
    }
  });

  it('lights one star per window, up to the constellation\'s count, only once tasks are open', () => {
    const closed = recordTask(EMPTY_MOON, 'article', '2027-01-01:0', 2);
    expect(closed).toBe(EMPTY_MOON);
    let s: MoonState = { ...EMPTY_MOON, tasksOpen: true };
    s = recordTask(s, 'article', '2027-01-01:0', 2);
    expect(recordTask(s, 'cycles', '2027-01-01:0', 2)).toBe(s);
    for (let q = 1; q < 8; q++) s = recordTask(s, 'cycles', `2027-01-${String(q + 1).padStart(2, '0')}:${q % 4}`, 2);
    expect(s.stars[2]).toBe(STARS_PER_SIGN);
    expect(s.tasksDone).toEqual(['article', 'cycles']);
  });
});

describe('the Sun\'s sign', () => {
  it('follows the engine at local noon', () => {
    expect(sunSignOn('2027-01-10', 'UTC')).toBe(9); // Capricorn
    expect(sunSignOn('2027-07-30', 'UTC')).toBe(4); // Leo
  });
});
