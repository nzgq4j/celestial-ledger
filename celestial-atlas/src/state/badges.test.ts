import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import { dayPillar, lunarNewYear } from '../engine/eastern';
import { mercuryStationsBetween, moonElongation, nextEclipses, nextMoonPhase, seasonTimes, speed } from '../engine/ephemeris';
import {
  BADGE_IDS, CORE_NUMBERS, DAWNS_NEEDED, DECK_SIZE, EMPTY_BADGES, LENS_KINDS, LEVELS, PILLAR_COUNT, STARS_SECTIONS, SUITS, checkIn, levelOf, localDay,
  mergeBadges, moonPhaseOnDay, BADGE_GROUPS, addEvent, eventText, nearBirthday, normalizeBadges, normalizeEvent, progressOf, recordArticle,
  recordCoreNumber, recordCycles, recordDraw, recordEntry, recordRevisit, recordStarsSection,
  type BadgeState,
} from './badges';

const UTC = 'UTC';
const at = (iso: string) => new Date(iso);
const now = at('2026-04-01T09:00:00Z');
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
    const a: BadgeState = {
      ...EMPTY_BADGES, earned: { first_light: '2026-01-02T00:00:00Z' }, checkInDays: 3, lastCheckIn: '2026-01-05', majors: [0, 4], kinds: ['tarot'],
      seasons: [0, 3], animals: [5], cards: ['major-0', 'major-4'], sections: ['chart'], numbers: ['lifePath'], pillars: [1],
    };
    const b: BadgeState = {
      ...EMPTY_BADGES, earned: { first_light: '2026-01-01T00:00:00Z', daily_draw: '2026-01-03T00:00:00Z' }, checkInDays: 5, lastCheckIn: '2026-01-04',
      majors: [4, 9], kinds: ['horoscope'], seasons: [3, 7], animals: [1], cards: ['cups-3', 'major-4'], sections: ['horoscope'], numbers: ['birthday'], pillars: [2],
    };
    expect(mergeBadges(a, b)).toEqual({
      earned: { first_light: '2026-01-01T00:00:00Z', daily_draw: '2026-01-03T00:00:00Z' },
      checkInDays: 5, lastCheckIn: '2026-01-05', majors: [0, 4, 9], kinds: ['horoscope', 'tarot'], events: [],
      seasons: [0, 3, 7], animals: [1, 5], cards: ['cups-3', 'major-0', 'major-4'], sections: ['chart', 'horoscope'], numbers: ['birthday', 'lifePath'], pillars: [1, 2],
    });
  });

  it('repairs stored values', () => {
    expect(normalizeBadges(null)).toEqual(EMPTY_BADGES);
    expect(normalizeBadges({ earned: { first_light: 'x', nope: 'y' }, checkInDays: -4, lastCheckIn: 'soon', majors: [3, 3, 22, 1.5], kinds: ['tarot', 'tarot'] }))
      .toEqual({ ...EMPTY_BADGES, earned: { first_light: 'x' }, checkInDays: 0, lastCheckIn: null, majors: [3], kinds: ['tarot'], events: [] });
    expect(normalizeBadges({
      seasons: [11, 12, -1, 11], animals: [0, 2.5], cards: ['major-21', 'major-22', 'cups-13', 'cups-14', 'joker'],
      sections: ['chart', 'tarot'], numbers: ['soulUrge', 'luck'], pillars: [0, 1, 10, 11],
    })).toMatchObject({ seasons: [11], animals: [0], cards: ['cups-13', 'major-21'], sections: ['chart'], numbers: ['soulUrge'], pillars: [1, 10] });
  });

  it('lists 28 badges in nine groups', () => {
    expect(BADGE_IDS).toHaveLength(28);
    expect(BADGE_GROUPS).toHaveLength(9);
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

describe("the sky's calendar", () => {
  const visit = (s: BadgeState, iso: string, zone = UTC) => checkIn(s, at(iso), zone, null);

  it('awards each equinox and solstice on its local day, then Wheel of the Year', () => {
    const t = seasonTimes(2026);
    let s: BadgeState = EMPTY_BADGES;
    const before = visit(s, DateTime.fromJSDate(t.march, { zone: UTC }).minus({ days: 1 }).toISO()!);
    expect(before.newly).not.toContain('march_equinox');
    const order = [['march', 'march_equinox'], ['june', 'june_solstice'], ['september', 'september_equinox'], ['december', 'december_solstice']] as const;
    order.forEach(([key, id], i) => {
      const r = visit(s, t[key].toISOString());
      expect(r.newly).toContain(id);
      expect(r.newly.includes('wheel_of_year')).toBe(i === order.length - 1);
      s = r.state;
    });
    expect(progressOf(s, 'wheel_of_year')).toEqual({ done: 4, total: 4 });
  });

  it('uses the local date of the equinox in the member\'s time zone', () => {
    const t = seasonTimes(2026).march; // 14:45 UTC on 20 March
    expect(visit(EMPTY_BADGES, '2026-03-20T03:00:00Z', 'Pacific/Kiritimati').newly).not.toContain('march_equinox');
    expect(localDay(t, 'Pacific/Kiritimati')).toBe('2026-03-21');
    expect(visit(EMPTY_BADGES, '2026-03-21T03:00:00Z', 'Pacific/Kiritimati').newly).toContain('march_equinox');
    expect(visit(EMPTY_BADGES, '2026-03-21T12:00:00Z', UTC).newly).not.toContain('march_equinox');
  });

  it('awards Eclipse Witness on the day of an eclipse found by the engine', () => {
    const e = nextEclipses(at('2026-01-01T00:00:00Z'));
    for (const peak of [e.lunar, e.solar]) {
      expect(visit(EMPTY_BADGES, peak.toISOString()).newly).toContain('eclipse_witness');
      const off = DateTime.fromJSDate(peak, { zone: UTC }).plus({ days: 4 }).toISO()!;
      expect(visit(EMPTY_BADGES, off).newly).not.toContain('eclipse_witness');
    }
  });

  it('awards Mercury Station only on a day when Mercury changes direction', () => {
    let d = DateTime.fromISO('2026-01-01T00:00:00Z', { zone: UTC });
    while (!mercuryStationsBetween(d.toJSDate(), d.plus({ days: 1 }).toJSDate())) d = d.plus({ days: 1 });
    expect(Math.sign(speed('mercury', d.toJSDate()))).not.toBe(Math.sign(speed('mercury', d.plus({ days: 1 }).toJSDate())));
    expect(visit(EMPTY_BADGES, d.plus({ hours: 12 }).toISO()!).newly).toContain('mercury_station');
    expect(visit(EMPTY_BADGES, d.plus({ days: 10, hours: 12 }).toISO()!).newly).not.toContain('mercury_station');
  });

  it('collects the twelve sun-sign seasons over a year, with gaps allowed', () => {
    let s: BadgeState = EMPTY_BADGES;
    let earnedAt = -1;
    for (let m = 0; m < 12; m++) {
      const r = visit(s, DateTime.fromISO('2026-01-05T12:00:00Z').plus({ months: m }).toISO()!);
      if (r.newly.includes('twelve_seasons')) earnedAt = m;
      s = r.state;
    }
    expect(s.seasons).toHaveLength(12);
    expect(earnedAt).toBe(11);
  });
});

describe('Eastern tradition', () => {
  it('awards Lunar New Year on the date the Eastern engine gives', () => {
    const lny = lunarNewYear(2027);
    expect(checkIn(EMPTY_BADGES, at(`${lny}T10:00:00Z`), UTC, null).newly).toContain('lunar_new_year');
    const next = DateTime.fromISO(lny).plus({ days: 1 }).toISODate();
    expect(checkIn(EMPTY_BADGES, at(`${next}T10:00:00Z`), UTC, null).newly).not.toContain('lunar_new_year');
  });

  it('collects the twelve day animals', () => {
    let s: BadgeState = EMPTY_BADGES;
    for (let i = 0; i < 12; i++) {
      const day = DateTime.fromISO('2026-04-01').plus({ days: i }).toISODate()!;
      const r = checkIn(s, at(`${day}T12:00:00Z`), UTC, null);
      expect(r.newly.includes('twelve_animals')).toBe(i === 11);
      s = r.state;
    }
    expect(s.animals).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(dayPillar('2026-04-01').branch).toBe(s.animals.find(a => a === dayPillar('2026-04-01').branch));
  });
});

describe('tarot collections', () => {
  const ALL = [
    ...Array.from({ length: 22 }, (_, i) => `major-${i}`),
    ...SUITS.flatMap(suit => Array.from({ length: 14 }, (_, i) => `${suit}-${i}`)),
  ];

  it('awards Four Suits once a card of every suit is drawn', () => {
    let r = recordDraw(EMPTY_BADGES, ['wands-1', 'cups-2', 'swords-3'], now);
    expect(r.newly).not.toContain('four_suits');
    expect(progressOf(r.state, 'four_suits')).toEqual({ done: 3, total: 4 });
    r = recordDraw(r.state, ['pentacles-13'], now);
    expect(r.newly).toEqual(['four_suits']);
  });

  it('awards The Whole Deck after all 78 cards, and ignores unknown ids', () => {
    expect(ALL).toHaveLength(DECK_SIZE);
    let s = recordDraw(EMPTY_BADGES, ['joker', 'cups-14'], now).state;
    expect(s.cards).toEqual([]);
    for (const id of ALL.slice(0, -1)) s = recordDraw(s, [id], now).state;
    expect(s.earned.whole_deck).toBeUndefined();
    const r = recordDraw(s, [ALL[ALL.length - 1]], now);
    expect(r.newly).toContain('whole_deck');
    expect(r.state.earned.major_arcana).toBeDefined();
  });
});

describe('chart, numbers, reading and reflection', () => {
  it('awards Chart Explorer once every Stars section is opened', () => {
    let s: BadgeState = EMPTY_BADGES;
    STARS_SECTIONS.forEach((k, i) => {
      const r = recordStarsSection(s, k, now);
      expect(r.newly.includes('chart_explorer')).toBe(i === STARS_SECTIONS.length - 1);
      s = r.state;
    });
    expect(recordStarsSection(s, 'chart', now).state).toBe(s);
  });

  it('awards Core Numbers once all five are viewed', () => {
    let s: BadgeState = EMPTY_BADGES;
    CORE_NUMBERS.forEach((k, i) => {
      const r = recordCoreNumber(s, k, now);
      expect(r.newly.includes('core_numbers')).toBe(i === CORE_NUMBERS.length - 1);
      s = r.state;
    });
  });

  it('awards Personal Cycles on viewing the cycles', () => {
    expect(recordCycles(EMPTY_BADGES, now).newly).toEqual(['personal_cycles']);
  });

  it('awards First Article, then Student of the Sky after every category', () => {
    let s: BadgeState = EMPTY_BADGES;
    for (let p = 1; p <= PILLAR_COUNT; p++) {
      const r = recordArticle(s, p, now);
      if (p === 1) expect(r.newly).toEqual(['first_article']);
      expect(r.newly.includes('student_of_sky')).toBe(p === PILLAR_COUNT);
      s = r.state;
    }
    expect(recordArticle(EMPTY_BADGES, 99, now).state.pillars).toEqual([]);
  });

  it('awards Second Look only for an entry saved at least 30 days earlier', () => {
    const saved = '2026-01-01T09:00:00Z';
    expect(recordRevisit(EMPTY_BADGES, saved, at('2026-01-30T09:00:00Z')).newly).toEqual([]);
    expect(recordRevisit(EMPTY_BADGES, saved, at('2026-01-31T09:00:00Z')).newly).toEqual(['second_look']);
    expect(recordRevisit(EMPTY_BADGES, 'not a date', now).newly).toEqual([]);
  });

  it('awards A Year in the Atlas one year after First Light', () => {
    const first = checkIn(EMPTY_BADGES, at('2026-05-10T12:00:00Z'), UTC, null).state;
    expect(checkIn(first, at('2027-05-09T12:00:00Z'), UTC, null).newly).not.toContain('year_in_atlas');
    expect(checkIn(first, at('2027-05-10T12:00:00Z'), UTC, null).newly).toContain('year_in_atlas');
  });
});

describe('levels', () => {
  const withGroups = (n: number): BadgeState => ({
    ...EMPTY_BADGES,
    earned: Object.fromEntries(BADGE_GROUPS.slice(0, n).map(g => [g.badges[0], '2026-01-01T00:00:00Z'])),
  });

  it('rises with the number of groups explored, not the number of badges', () => {
    expect(levelOf(EMPTY_BADGES)).toEqual({ id: 'new', index: 0, groups: 0, next: 2 });
    expect(levelOf(withGroups(1)).id).toBe('new');
    expect(levelOf(withGroups(2)).id).toBe('crescent');
    expect(levelOf(withGroups(4)).id).toBe('firstQuarter');
    expect(levelOf(withGroups(6)).id).toBe('gibbous');
    expect(levelOf(withGroups(9))).toEqual({ id: 'full', index: 4, groups: 9, next: null });
    // Many badges in one group stay at New Moon.
    const oneGroup = { ...EMPTY_BADGES, earned: { first_light: 'x', seven_dawns: 'x' } };
    expect(levelOf(oneGroup).groups).toBe(1);
  });

  it('never needs Atlas+: every level threshold fits within the groups', () => {
    expect(LEVELS[LEVELS.length - 1].groups).toBe(BADGE_GROUPS.length);
  });
});
