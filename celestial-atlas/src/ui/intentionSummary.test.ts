import { describe, expect, it } from 'vitest';
import { contentFor, stringsFor } from '../i18n';
import type { IntentionLink, ReadingRef } from '../state/intentions';
import { firstSentence, linkSummary } from './intentionSummary';

const link = (ref: ReadingRef): IntentionLink => ({
  id: 'l1', kind: ref.kind, key: 'k', ref, journalEntryId: null, themes: [], state: 'saved', createdAt: '2026-12-19T10:00:00Z',
});

describe('firstSentence', () => {
  it('keeps the first sentence and shortens long text', () => {
    expect(firstSentence('One thing. Another thing.')).toBe('One thing.');
    expect(firstSentence('x'.repeat(200), 20)).toHaveLength(20);
  });
});

describe('linkSummary', () => {
  const c = contentFor('en'), s = stringsFor('en');
  const refs: ReadingRef[] = [
    { kind: 'horoscope', sign: 4, period: 'daily', date: '2026-12-19' },
    { kind: 'numerology', number: 'personalDay', value: 7, date: '2026-12-19' },
    { kind: 'numerology', number: 'lifePath', value: 11, date: '2026-12-19' },
    { kind: 'card_of_day', card: 'major-0', reversed: false, date: '2026-12-19' },
    { kind: 'tarot', cards: [{ id: 'major-1', reversed: true }], spread: 'daily', deck: 'traditional', date: '2026-12-19' },
    { kind: 'lunation', phase: 4, sign: 2, date: '2026-12-19' },
    { kind: 'transit', body: 'mercury', sign: 8, retro: true, date: '2026-12-19' },
    { kind: 'chart', body: 'venus', sign: 6 },
  ];
  it.each(refs)('gives a short line for $kind', ref => {
    const line = linkSummary(link(ref), c, s);
    expect(line.length).toBeGreaterThan(5);
    expect(line.length).toBeLessThanOrEqual(160);
  });
  it('leaves the viewing-time Moon out of a daily horoscope', () => {
    const line = linkSummary(link(refs[0]), c, s);
    expect(line).not.toMatch(/Moon/);
  });
  it('says when a linked journal entry was deleted', () => {
    expect(linkSummary(link({ kind: 'journal', entryId: 'x', type: 'reflection', date: '2026-12-19' }), c, s)).toBe(s.intentions.deletedEntry);
  });
});
