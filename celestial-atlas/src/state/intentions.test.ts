import { describe, expect, it } from 'vitest';
import {
  allowedActions, cardThemes, connectionsFor, cyclePosition, dayMarks, draftProblem, isRef, isTheme, linkedTo,
  normalizeIntention, periodEnd, refKey, refThemes, reviewDue, statusAfter, suggestThemes, summary, THEMES, timeline,
  NUMBER_THEMES, SIGN_THEMES, MAJOR_THEMES, BODY_THEMES,
  type Intention, type IntentionDraft, type ReadingRef,
} from './intentions';
import { moonElongation } from '../engine/ephemeris';
import TAROT_CARDS from '../engine/tarotData';
import { refLabel } from '../ui/intentionLabels';
import { contentFor, stringsFor } from '../i18n';

const base = (over: Partial<Intention> = {}): Intention => ({
  id: 'i1', statement: 'Speak plainly', description: null, themes: ['communication', 'boundaries'], origin: null,
  duration: 'custom', startsOn: '2026-12-01', endsOn: '2026-12-31', reviewOn: '2026-12-20', status: 'active', notify: true,
  createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-01T10:00:00Z', closedAt: null,
  history: [{ action: 'created', at: '2026-12-01T10:00:00Z', detail: {} }], links: [], ...over,
});

describe('theme taxonomy', () => {
  it('has the fifteen themes and every mapping uses them', () => {
    expect(THEMES).toHaveLength(15);
    const all = [...Object.values(NUMBER_THEMES), ...SIGN_THEMES, ...MAJOR_THEMES, ...Object.values(BODY_THEMES)].flat();
    expect(all.every(isTheme)).toBe(true);
    expect(SIGN_THEMES).toHaveLength(12);
    expect(MAJOR_THEMES).toHaveLength(22);
  });
  it('gives every tarot card at least one theme; aces add renewal', () => {
    for (const c of TAROT_CARDS) expect(cardThemes(c.id).length, c.id).toBeGreaterThan(0);
    expect(cardThemes('cups-0')).toContain('renewal');
    expect(cardThemes('cups-5')).not.toContain('renewal');
    expect(cardThemes('nope-1')).toEqual([]);
  });
  it('suggests at most three themes from a reading', () => {
    expect(suggestThemes({ kind: 'transit', body: 'venus', sign: 6, date: '2026-12-18' }).length).toBeLessThanOrEqual(3);
    expect(suggestThemes(null)).toEqual([]);
  });
});

describe('references', () => {
  const refs: ReadingRef[] = [
    { kind: 'horoscope', sign: 2, period: 'daily', date: '2026-12-18' },
    { kind: 'numerology', number: 'personalDay', value: 7, date: '2026-12-18' },
    { kind: 'numerology', number: 'lifePath', value: 11, date: '2026-12-18' },
    { kind: 'card_of_day', card: 'major-17', reversed: false, date: '2026-12-18' },
    { kind: 'tarot', cards: [{ id: 'swords-2', reversed: true }, { id: 'major-0', reversed: false }], spread: 'three', deck: 'traditional', date: '2026-12-18' },
    { kind: 'lunation', phase: 4, sign: 3, date: '2026-12-24' },
    { kind: 'transit', body: 'mercury', sign: 8, retro: true, date: '2026-12-18' },
    { kind: 'chart', body: 'moon', sign: 11 },
    { kind: 'journal', entryId: 'ABC-123', type: 'Reflection', date: '2026-12-18' },
  ];
  it('builds keys the database accepts and checks round-trips', () => {
    for (const r of refs) {
      expect(refKey(r)).toMatch(/^[a-z0-9_:.-]{1,120}$/);
      expect(isRef(JSON.parse(JSON.stringify(r)))).toBe(true);
    }
    expect(new Set(refs.map(refKey)).size).toBe(refs.length);
  });
  it('keys natal numbers without a date and personal cycles with one', () => {
    expect(refKey(refs[2])).toBe('numerology:lifepath:11:natal');
    expect(refKey(refs[1])).toBe('numerology:personalday:7:2026-12-18');
  });
  it('rejects malformed references', () => {
    expect(isRef(null)).toBe(false);
    expect(isRef({ kind: 'horoscope', sign: 12, period: 'daily', date: '2026-12-18' })).toBe(false);
    expect(isRef({ kind: 'tarot', cards: [], spread: 'x', deck: 'y', date: '2026-12-18' })).toBe(false);
    expect(isRef({ kind: 'unknown' })).toBe(false);
  });
  it('reads themes from the reading content', () => {
    expect(refThemes(refs[0])).toEqual(SIGN_THEMES[2]);
    expect(refThemes(refs[5])).toEqual(['reflection', 'release']);
    expect(refThemes(refs[8])).toEqual([]);
  });
});

describe('periods', () => {
  const start = new Date(2026, 11, 18, 9);
  it('ends a Personal Month and Year with the calendar month and year', () => {
    expect(periodEnd('personal_month', start)).toBe('2026-12-31');
    expect(periodEnd('personal_month', new Date(2027, 1, 3))).toBe('2027-02-28');
    expect(periodEnd('personal_year', start)).toBe('2026-12-31');
  });
  it('has no computed end for custom and open intentions', () => {
    expect(periodEnd('custom', start)).toBeNull();
    expect(periodEnd('open', start)).toBeNull();
  });
  it('ends at the next New or Full Moon from the ephemeris, within a month', () => {
    for (const d of ['new_moon', 'full_moon'] as const) {
      const end = periodEnd(d, start)!;
      expect(end > '2026-12-18').toBe(true);
      const days = (new Date(end).getTime() - new Date('2026-12-18').getTime()) / 86_400_000;
      expect(days).toBeLessThanOrEqual(31);
      const e = moonElongation(new Date(`${end}T12:00:00`));
      const target = d === 'new_moon' ? 0 : 180;
      expect(Math.min(Math.abs(e - target), 360 - Math.abs(e - target))).toBeLessThan(15);
    }
  });
  it('runs a lunar cycle about one synodic month', () => {
    const end = periodEnd('lunar_cycle', start)!;
    const days = (new Date(end).getTime() - new Date('2026-12-18').getTime()) / 86_400_000;
    expect(days).toBeGreaterThanOrEqual(28);
    expect(days).toBeLessThanOrEqual(31);
  });
  it('shows elapsed days without scoring', () => {
    const i = base();
    expect(cyclePosition(i, '2026-12-01')).toEqual({ day: 1, total: 31 });
    expect(cyclePosition(i, '2026-12-18')).toEqual({ day: 18, total: 31 });
    expect(cyclePosition(i, '2027-01-09')).toEqual({ day: 31, total: 31 });
    expect(cyclePosition(base({ endsOn: null }), '2026-12-18')).toBeNull();
  });
  it('is due for review from the review date while active', () => {
    expect(reviewDue(base(), '2026-12-19')).toBe(false);
    expect(reviewDue(base(), '2026-12-20')).toBe(true);
    expect(reviewDue(base({ status: 'paused' }), '2026-12-21')).toBe(false);
    expect(reviewDue(base({ reviewOn: null }), '2026-12-31')).toBe(true);
  });
});

describe('drafts and lifecycle', () => {
  const d: IntentionDraft = { statement: ' Rest more ', description: '', themes: [], origin: null, duration: 'custom', endsOn: '2026-12-25', reviewOn: null, notify: true };
  it('checks drafts like the database', () => {
    expect(draftProblem(d, '2026-12-18')).toBeNull();
    expect(draftProblem({ ...d, statement: '   ' }, '2026-12-18')).toBe('statement');
    expect(draftProblem({ ...d, statement: 'x'.repeat(201) }, '2026-12-18')).toBe('statement');
    expect(draftProblem({ ...d, endsOn: '2026-12-17' }, '2026-12-18')).toBe('end');
    expect(draftProblem({ ...d, endsOn: null }, '2026-12-18')).toBe('end');
    expect(draftProblem({ ...d, duration: 'open', endsOn: null }, '2026-12-18')).toBeNull();
    expect(draftProblem({ ...d, reviewOn: '2026-12-01' }, '2026-12-18')).toBe('review');
  });
  it('offers only the transitions the database allows', () => {
    expect(allowedActions('active')).not.toContain('resumed');
    expect(allowedActions('paused')).toContain('resumed');
    expect(allowedActions('paused')).not.toContain('paused');
    expect(allowedActions('completed')).toEqual([]);
    expect(allowedActions('released')).toEqual([]);
    expect(statusAfter('active', 'paused')).toBe('paused');
    expect(statusAfter('paused', 'resumed')).toBe('active');
    expect(statusAfter('active', 'continued')).toBe('active');
    expect(statusAfter('paused', 'released')).toBe('released');
  });
});

describe('connections', () => {
  const ref: ReadingRef = { kind: 'horoscope', sign: 2, period: 'daily', date: '2026-12-18' }; // Gemini: communication, growth
  const cand = { ref, themes: refThemes(ref) };
  it('connects active intentions on a shared theme, with the shared themes named', () => {
    const c = connectionsFor([base(), base({ id: 'i2', themes: ['stability'] })], cand);
    expect(c).toHaveLength(1);
    expect(c[0].shared).toEqual(['communication']);
  });
  it('leaves out paused intentions and readings already saved or dismissed', () => {
    expect(connectionsFor([base({ status: 'paused' })], cand)).toEqual([]);
    const link = { id: 'l', kind: 'horoscope' as const, key: refKey(ref), ref, journalEntryId: null, themes: [], state: 'dismissed' as const, createdAt: '2026-12-18T00:00:00Z' };
    expect(connectionsFor([base({ links: [link] })], cand)).toEqual([]);
    expect(linkedTo([base({ links: [link] })], ref)).toEqual([]);
    expect(linkedTo([base({ links: [{ ...link, state: 'saved' }] })], ref)).toHaveLength(1);
  });
});

describe('timeline, calendar marks and summary', () => {
  const ref: ReadingRef = { kind: 'lunation', phase: 4, sign: 3, date: '2026-12-24' };
  const saved = { id: 'l1', kind: 'lunation' as const, key: refKey(ref), ref, journalEntryId: null, themes: ['reflection' as const], state: 'saved' as const, createdAt: '2026-12-10T08:00:00Z' };
  const i = base({
    links: [saved, { ...saved, id: 'l2', key: 'x', state: 'dismissed' }],
    history: [{ action: 'created', at: '2026-12-01T10:00:00Z', detail: {} }, { action: 'continued', at: '2026-12-12T10:00:00Z', detail: {} }],
  });
  it('orders history, saved links and upcoming dates, without dismissed items', () => {
    const t = timeline(i, '2026-12-18');
    expect(t.map(x => x.kind)).toEqual(['history', 'link', 'history', 'upcoming', 'upcoming']);
    expect(t.filter(x => x.kind === 'upcoming').map(x => (x as { what: string }).what)).toEqual(['review', 'end']);
    expect(timeline(base({ status: 'completed' }), '2026-12-18').some(x => x.kind === 'upcoming')).toBe(false);
  });
  it('marks start, review and end days in the calendar, only for open intentions', () => {
    expect(dayMarks([i], '2026-12-01')).toEqual([{ intention: i, what: 'start' }]);
    expect(dayMarks([i], '2026-12-20').map(m => m.what)).toEqual(['review']);
    expect(dayMarks([i], '2026-12-31').map(m => m.what)).toEqual(['end']);
    expect(dayMarks([base({ status: 'released' })], '2026-12-01')).toEqual([]);
  });
  it('summarizes recorded actions and saved themes in a range', () => {
    expect(summary([i], '2026-01-01', '2026-12-31')).toEqual({ set: 1, continued: 1, completed: 0, released: 0, themes: ['reflection'] });
    expect(summary([i], '2027-01-01', '2027-12-31').set).toBe(0);
  });
});

describe('normalizeIntention', () => {
  it('keeps valid stored intentions and drops broken ones', () => {
    expect(normalizeIntention(JSON.parse(JSON.stringify(base())))).toEqual(base());
    expect(normalizeIntention({ id: 'x' })).toBeNull();
    expect(normalizeIntention({ ...base(), status: 'archived' })).toBeNull();
    expect(normalizeIntention({ ...base(), themes: ['growth', 'nonsense'] })!.themes).toEqual(['growth']);
  });
});

describe('refLabel', () => {
  it('names readings in each language without their text', () => {
    for (const l of ['en', 'es', 'fr', 'de'] as const) {
      const c = contentFor(l), st = stringsFor(l);
      expect(refLabel({ kind: 'horoscope', sign: 0, period: 'daily', date: '2026-12-18' }, c, st)).toContain(c.signs[0].name);
      expect(refLabel({ kind: 'card_of_day', card: 'major-17', reversed: false, date: '2026-12-18' }, c, st)).not.toContain('major-17');
      expect(refLabel({ kind: 'numerology', number: 'personalDay', value: 7, date: '2026-12-18' }, c, st)).toContain(st.numbers.personalDay);
      expect(refLabel({ kind: 'numerology', number: 'lifePath', value: 11, date: '2026-12-18' }, c, st)).toContain('11');
    }
  });
});
