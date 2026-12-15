import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import { moonElongation, nextMoonPhase } from '../engine/ephemeris';
import {
  BADGE_IDS, DAWNS_NEEDED, EMPTY_BADGES, LENS_KINDS, checkIn, localDay, mergeBadges, moonPhaseOnDay,
  BADGE_GROUPS, addEvent, eventText, nearBirthday, normalizeBadges, normalizeEvent, progressOf, recordDraw, recordEntry,
  type BadgeState,
} from './badges';

const UTC = 'UTC';
const at = (iso: string) => new Date(iso);
/** A day with neither a New nor a Full Moon, found with the engine rather than assumed. */
function quietDay(from: string): string {
  let d = DateTime.fromISO(from, { zone: UTC });
  while (moonPhaseOnDay(0, d.toISODate()!, UTC) || moonPhaseOnDay(180, d.toISODate()!, UTC)) d = d.plus({ days: 1 });
  return d.toISODate()!;
}

describe('check-ins', () => {
  it('awards First Light on the first visit and counts each local day once', () => {
    const day = quietDay('2026-03-02');
    const first = checkIn(EMPTY_BADGES, at(`${day}T08:00:00Z`), UTC, null);
    expect(first.newly).toEqual(['first_light']);
    expect(first.state.checkInDays).toBe(1);
    const again = checkIn(first.state, at(`${day}T21:00:00Z`), UTC, null);
    expect(again.newly).toEqual([]);
    expect(again.state.checkInDays).toBe(1);
  });

  it('awards Seven Dawns on the seventh day, with gaps allowed and nothing lost', () => {
    let s: BadgeState = EMPTY_BADGES;
    let earnedOn = -1;
    for (let i = 0; i < DAWNS_NEEDED; i++) {
      // Every third day: gaps do not reset anything.
      const r = checkIn(s, DateTime.fromISO('2026-05-01T12:00:00Z').plus({ days: i * 3 }).toJSDate(), UTC, null);
      if (r.newly.includes('seven_dawns')) earnedOn = i + 1;
      s = r.state;
    }
    expect(earnedOn).toBe(DAWNS_NEEDED);
    expect(progressOf(s, 'seven_dawns')).toEqual({ done: DAWNS_NEEDED, total: DAWNS_NEEDED });
  });

  it('uses the local date in the given time zone', () => {
    expect(localDay(at('2026-06-30T23:30:00Z'), 'UTC')).toBe('2026-06-30');
    expect(localDay(at('2026-06-30T23:30:00Z'), 'Asia/Tokyo')).toBe('2026-07-01');
    expect(localDay(at('2026-06-30T23:30:00Z'), 'America/Los_Angeles')).toBe('2026-06-30');
  });
});

describe('Moon phases', () => {
  for (const [target, id] of [[0, 'new_moon'], [180, 'full_moon']] as const) {
    it(`awards ${id} only on the local day of the phase`, () => {
      const t = nextMoonPhase(target, at('2026-02-01T00:00:00Z'), 40)!;
      expect(t).not.toBeNull();
      // The engine's own elongation agrees with the time it found.
      const e = moonElongation(t);
      expect(Math.min(Math.abs(e - target), 360 - Math.abs(e - target))).toBeLessThan(0.01);

      for (const zone of ['UTC', 'Asia/Tokyo', 'America/Los_Angeles']) {
        const day = localDay(t, zone);
        expect(moonPhaseOnDay(target, day, zone)).toBe(true);
        const before = DateTime.fromISO(day, { zone }).minus({ days: 1 }).toISODate()!;
        const after = DateTime.fromISO(day, { zone }).plus({ days: 1 }).toISODate()!;
        expect(moonPhaseOnDay(target, before, zone)).toBe(false);
        expect(moonPhaseOnDay(target, after, zone)).toBe(false);
        const r = checkIn(EMPTY_BADGES, t, zone, null);
        expect(r.newly).toContain(id);
      }
    });
  }

  it('matches the engine sequence of phases over 90 local days', () => {
    const zone = 'Europe/Paris';
    const first = DateTime.fromISO('2026-08-01', { zone });
    const last = first.plus({ days: 90 });
    for (const target of [0, 180] as const) {
      const days: string[] = [];
      for (let d = first; d < last; d = d.plus({ days: 1 })) if (moonPhaseOnDay(target, d.toISODate()!, zone)) days.push(d.toISODate()!);
      const events: string[] = [];
      for (let t = nextMoonPhase(target, first.toJSDate(), 90); t && t < last.toJSDate(); t = nextMoonPhase(target, new Date(t.getTime() + 86_400_000), 90))
        events.push(localDay(t, zone));
      expect(days).toEqual(events);
      expect(days.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('Solar Return', () => {
  it('counts three days either side of the birthday, across the new year', () => {
    expect(nearBirthday('2026-07-28', '1991-07-28')).toBe(true);
    expect(nearBirthday('2026-07-25', '1991-07-28')).toBe(true);
    expect(nearBirthday('2026-07-31', '1991-07-28')).toBe(true);
    expect(nearBirthday('2026-08-01', '1991-07-28')).toBe(false);
    expect(nearBirthday('2026-12-30', '1990-01-01')).toBe(true);
    expect(nearBirthday('2027-01-02', '1990-12-31')).toBe(true);
  });

  it('places a 29 February birthday on 28 February in other years', () => {
    expect(nearBirthday('2027-02-25', '2000-02-29')).toBe(true);
    expect(nearBirthday('2027-03-04', '2000-02-29')).toBe(false);
    expect(nearBirthday('2028-03-03', '2000-02-29')).toBe(true);
  });

  it('is awarded by a check-in near the birthday', () => {
    const r = checkIn(EMPTY_BADGES, at('2026-07-27T10:00:00Z'), UTC, '1991-07-28');
    expect(r.newly).toContain('solar_return');
    expect(checkIn(EMPTY_BADGES, at('2026-09-27T10:00:00Z'), UTC, '1991-07-28').newly).not.toContain('solar_return');
  });
});

describe('tarot and journal', () => {
  it('awards the Daily Draw for any reading and the Major Arcana once all 22 are drawn', () => {
    const now = at('2026-04-01T09:00:00Z');
    let r = recordDraw(EMPTY_BADGES, ['cups-3'], now);
    expect(r.newly).toEqual(['daily_draw']);
    for (let n = 0; n < 21; n++) r = recordDraw(r.state, [`major-${n}`, `major-${n}`], now);
    expect(r.state.majors).toHaveLength(21);
    expect(r.newly).toEqual([]);
    r = recordDraw(r.state, ['major-21', 'swords-1'], now);
    expect(r.newly).toEqual(['major_arcana']);
    expect(progressOf(r.state, 'major_arcana')).toEqual({ done: 22, total: 22 });
  });

  it('awards First Entry once and Every Lens after Today, Stars, Numbers and Tarot', () => {
    const now = at('2026-04-01T09:00:00Z');
    let r = recordEntry(EMPTY_BADGES, 'compatibility', now);
    expect(r.newly).toEqual(['first_entry']);
    for (const k of LENS_KINDS.slice(0, -1)) {
      r = recordEntry(r.state, k, now);
      expect(r.newly).toEqual([]);
    }
    r = recordEntry(r.state, LENS_KINDS[LENS_KINDS.length - 1], now);
    expect(r.newly).toEqual(['every_lens']);
  });
});

describe('storage and sync', () => {
  it('merges device and account copies without losing anything', () => {
    const a: BadgeState = { earned: { first_light: '2026-01-02T00:00:00Z' }, checkInDays: 3, lastCheckIn: '2026-01-05', majors: [0, 4], kinds: ['tarot'], events: [] };
    const b: BadgeState = { earned: { first_light: '2026-01-01T00:00:00Z', daily_draw: '2026-01-03T00:00:00Z' }, checkInDays: 5, lastCheckIn: '2026-01-04', majors: [4, 9], kinds: ['horoscope'], events: [] };
    expect(mergeBadges(a, b)).toEqual({
      earned: { first_light: '2026-01-01T00:00:00Z', daily_draw: '2026-01-03T00:00:00Z' },
      checkInDays: 5, lastCheckIn: '2026-01-05', majors: [0, 4, 9], kinds: ['horoscope', 'tarot'], events: [],
    });
  });

  it('repairs stored values', () => {
    expect(normalizeBadges(null)).toEqual(EMPTY_BADGES);
    expect(normalizeBadges({ earned: { first_light: 'x', nope: 'y' }, checkInDays: -4, lastCheckIn: 'soon', majors: [3, 3, 22, 1.5], kinds: ['tarot', 'tarot'] }))
      .toEqual({ earned: { first_light: 'x' }, checkInDays: 0, lastCheckIn: null, majors: [3], kinds: ['tarot'], events: [] });
  });

  it('lists nine starter badges', () => {
    expect(BADGE_IDS).toHaveLength(9);
  });
});

describe('special-event badges', () => {
  const raw = {
    id: 'eclipse_2027',
    names: { en: 'Eclipse Night', es: 'Noche de eclipse', fr: 'Nuit d’éclipse', de: 'Finsternisnacht' },
    blurbs: { en: 'You were there.', es: 'Estuviste allí.', fr: 'Vous y étiez.', de: 'Du warst dabei.' },
    icon: 'eclipse', color: 'violet', earned_at: '2027-08-02T20:00:00Z',
  };

  it('accepts a well-formed event from the server and drops malformed ones', () => {
    const e = normalizeEvent(raw);
    expect(e).toMatchObject({ id: 'eclipse_2027', icon: 'eclipse', color: 'violet', earnedAt: '2027-08-02T20:00:00Z' });
    expect(normalizeEvent({ ...raw, icon: 'skull' })).toBeNull();
    expect(normalizeEvent({ ...raw, color: '#ff0000' })).toBeNull();
    expect(normalizeEvent({ ...raw, id: 'Bad Id' })).toBeNull();
    expect(normalizeEvent({ ...raw, names: { es: 'Sin inglés' } })).toBeNull();
    expect(normalizeEvent({ ...raw, earned_at: 'yesterday' })).toBeNull();
  });

  it('keeps each event once, at its earliest time, through storage and merging', () => {
    const e = normalizeEvent(raw)!;
    const later = { ...e, earnedAt: '2027-09-01T00:00:00Z' };
    const a = addEvent(EMPTY_BADGES, e);
    expect(addEvent(a, later)).toBe(a);
    const merged = mergeBadges({ ...EMPTY_BADGES, events: [later] }, a);
    expect(merged.events).toEqual([e]);
    expect(normalizeBadges(JSON.parse(JSON.stringify(merged))).events).toEqual([e]);
    expect(normalizeBadges({ events: [{ id: 'x' }] }).events).toEqual([]);
  });

  it('shows the member\'s language, or English when missing', () => {
    expect(eventText({ en: 'Eclipse Night', de: 'Finsternisnacht' }, 'de')).toBe('Finsternisnacht');
    expect(eventText({ en: 'Eclipse Night' }, 'fr')).toBe('Eclipse Night');
  });

  it('places every starter badge in exactly one group', () => {
    const grouped = BADGE_GROUPS.flatMap(g => [...g.badges]).sort();
    expect(grouped).toEqual([...BADGE_IDS].sort());
  });
});
