import { describe, expect, it } from 'vitest';
import citiesFile from '../data/cities.json';
import { DE } from '../i18n/content/de';
import { chart, dayChart, findAspects, type Profile } from './atlas';
import { localizeDayChart } from './localize';
import { buildIndex, largestCityIn, type Place } from './places';

const items = buildIndex(citiesFile as unknown as Parameters<typeof buildIndex>[0]);
/** The coordinates printed on the reference chart: 40°42′N, 74°00′W. */
const NEW_YORK: Place = { id: 5128581, name: 'New York City', region: 'New York', country: 'United States', lat: 40 + 42 / 60, lon: -74, timeZone: 'America/New_York' };

describe('day chart', () => {
  const day = dayChart('2026-12-26', NEW_YORK);

  // Reference: a chart published by astrolis.com for New York, 26 December 2026, 12:00 EST.
  it('matches a published chart for New York at noon on 26 December 2026, within 2 arcminutes', () => {
    const at = (sign: number, deg: number, min: number) => sign * 30 + deg + min / 60;
    const expected: Record<string, number> = {
      sun: at(9, 4, 55), moon: at(4, 12, 18), mercury: at(9, 1, 29), venus: at(7, 18, 18), mars: at(5, 9, 6),
      jupiter: at(4, 26, 43), saturn: at(0, 8, 9), uranus: at(2, 2, 28), neptune: at(0, 1, 40), pluto: at(10, 4, 11),
    };
    for (const b of day.bodies) expect(Math.abs(b.lon - expected[b.key]) * 60, b.key).toBeLessThan(2);
    expect(Math.abs(day.rising.lon - at(0, 10, 44)) * 60).toBeLessThan(2);
    expect(Math.abs(day.mc.lon - at(9, 5, 41)) * 60).toBeLessThan(2);
    expect(day.bodies.filter(b => 'retro' in b && b.retro).map(b => b.key)).toEqual(['jupiter', 'uranus']);
  });

  it('records noon in the city, the place and the method', () => {
    expect(day.record).toMatchObject({
      kind: 'day-chart', localDate: '2026-12-26', localTime: '12:00', timeZone: 'America/New_York', utc: '2026-12-26T17:00:00.000Z',
      utcOffsetMinutes: -300, houseSystem: 'equal', nodeType: 'not calculated', zodiac: 'tropical', placeId: 5128581,
    });
    expect(dayChart('2026-07-04', NEW_YORK).record.utc).toBe('2026-07-04T16:00:00.000Z');
    expect(dayChart('2026-12-26', NEW_YORK).record.id).toBe(day.record.id);
    expect(dayChart('2026-12-27', NEW_YORK).record.id).not.toBe(day.record.id);
  });

  it('puts every body in the equal house that contains it', () => {
    for (const b of day.bodies) {
      const into = (b.lon - day.houses[b.house - 1].lon + 360) % 360;
      expect(into, b.key).toBeLessThan(30);
    }
  });

  it('backs everything it shows with evidence from its record', () => {
    const ids = [day.rising.evidenceId, day.mc.evidenceId, day.phaseEvidenceId, ...day.houses.map(h => h.evidenceId),
      ...day.bodies.flatMap(b => [b.evidenceId, b.houseEvidenceId])];
    expect(ids.every(id => day.evidence[id]?.recordId === day.record.id)).toBe(true);
    expect(findAspects(day.bodies, day.record.id).every(a => a.evidence.recordId === day.record.id)).toBe(true);
  });

  it('gives the same positions as a birth chart cast for that moment', () => {
    const p: Profile = { name: 'A', date: '2026-12-26', time: '12:00', timeUnknown: false, place: NEW_YORK };
    const ch = chart(p);
    expect(day.bodies.map(b => b.lon)).toEqual([ch.sun, ch.moon, ...ch.planets].map(b => b.lon));
    expect(day.houses.map(h => h.lon)).toEqual(ch.houses.map(h => h.lon));
  });

  it('changes only names when translated', () => {
    const t = localizeDayChart(day, DE);
    expect(t.bodies[0].name).toBe('Sonne');
    expect(t.bodies.map(b => [b.lon, b.house, b.evidenceId])).toEqual(day.bodies.map(b => [b.lon, b.house, b.evidenceId]));
  });
});

describe('largestCityIn', () => {
  it('finds the largest city in a time zone', () => {
    expect(largestCityIn(items, 'America/New_York')?.name).toBe('New York City');
    expect(largestCityIn(items, 'Europe/Paris')?.name).toBe('Paris');
  });
  it('understands an older zone name', () => {
    expect(largestCityIn(items, 'Asia/Calcutta')?.timeZone).toBe('Asia/Kolkata');
  });
  it('returns null when no city is listed for the zone', () => {
    expect(largestCityIn(items, 'Etc/GMT+12')).toBeNull();
  });
});
