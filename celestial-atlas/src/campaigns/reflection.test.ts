import { describe, expect, it } from 'vitest';
import { en } from '../i18n/strings';
import { es } from '../i18n/strings.es';
import { fr } from '../i18n/strings.fr';
import { de } from '../i18n/strings.de';
import { parseJournal } from '../state/journalFormat';
import { ANSWER_MAX, reflectionBody, reflectionQuestions } from './reflection';

describe('annual reflection', () => {
  it('asks one question per area and the two for the member’s number, in every language', () => {
    for (const s of [en, es, fr, de]) {
      expect(s.campaign.areas).toHaveLength(8);
      expect(s.campaign.prompts).toHaveLength(8);
      expect(s.campaign.numbers).toHaveLength(9);
      for (const pair of s.campaign.numbers) expect(pair).toHaveLength(2);
      const q = reflectionQuestions(s.campaign, 2027, 7);
      expect(q).toHaveLength(10);
      expect(new Set(q.map(x => x.id)).size).toBe(10);
      expect(q.every(x => !x.question.includes('{'))).toBe(true);
      expect(q.some(x => x.question.includes('2027'))).toBe(true);
    }
  });

  it('keeps the English questions word for word from the reflection page', () => {
    const q = reflectionQuestions(en.campaign, 2027, 9);
    expect(q[0].question).toBe('What have I been planning that I could start in the first months of 2027?');
    expect(q[9].question).toBe('What have the last nine years taught me that I want to carry forward?');
  });

  it('saves answered questions only, under their area, and refuses an empty reflection', () => {
    const q = reflectionQuestions(en.campaign, 2027, 4);
    expect(reflectionBody(q, {})).toBeNull();
    expect(reflectionBody(q, { a0: '   ' })).toBeNull();
    const body = reflectionBody(q, { a0: 'Learn to draw.', 'n4-1': 'A garden.\n\n\nSlowly.' })!;
    const blocks = parseJournal(body);
    expect(blocks.map(b => b.heading)).toEqual([
      'What I want to begin', 'What have I been planning that I could start in the first months of 2027?',
      'For Personal Year 4', 'What would I like to build slowly and well?',
    ]);
    expect(blocks[1].text).toBe('Learn to draw.');
    expect(blocks[3].text).toBe('A garden.\nSlowly.');
  });

  it('stays within the journal limit when every answer is full', () => {
    const q = reflectionQuestions(de.campaign, 2027, 8);
    const body = reflectionBody(q, Object.fromEntries(q.map(x => [x.id, 'x'.repeat(ANSWER_MAX + 200)])))!;
    expect(body.length).toBeLessThan(20000);
  });
});
