import { describe, expect, it } from 'vitest';
import { CAMPAIGN_2027, CARD_FORMATS, PERSONAL_YEAR_NUMBERS, cardPath, personalYearPath, shareUrl } from './personalYear';
import { PERSONAL_YEAR_CARDS, cardAlt, shareTexts } from './personalYearContent';
import { chain, resultNumbers } from './calculator';
import { PERSONAL_YEAR } from '../engine/cycleText';
import { contentFor, LOCALES } from '../i18n';

describe('Personal Year campaign', () => {
  it('calculates the Universal Year from the engine', () => {
    expect(CAMPAIGN_2027.universalYear).toBe(2);
  });

  it('publishes the 2027 pages on the date the owner approved them', () => {
    const p = CAMPAIGN_2027.published;
    expect([p.hub, p.calculator, p.landing, p.monthly, p.reflection, ...Object.values(p.numbers)].every((x) => x === '2026-12-24')).toBe(true);
  });

  it('builds share links and card addresses from the number only', () => {
    for (const n of PERSONAL_YEAR_NUMBERS) {
      const link = shareUrl(CAMPAIGN_2027, n);
      expect(link).toMatch(/^https:\/\/www\.celestialatlas\.app\/[a-z0-9/-]+\?utm_source=share&utm_medium=referral&utm_campaign=personal_year_2027$/);
      for (const f of Object.keys(CARD_FORMATS) as (keyof typeof CARD_FORMATS)[])
        expect(cardPath(CAMPAIGN_2027, n, f)).toBe(`/api/og/personal-year?year=2027&n=${n}&format=${f}`);
    }
    // With the nine pages published, links open the number's page; without them, the calculator.
    expect(shareUrl(CAMPAIGN_2027, 7)).toContain(personalYearPath(CAMPAIGN_2027, 7) + '?');
    expect(shareUrl({ ...CAMPAIGN_2027, numberPages: false }, 7)).toContain('/personal-year-calculator?');
  });

  it('has card content for all nine numbers, within card limits and the writing rules', () => {
    for (const n of PERSONAL_YEAR_NUMBERS) {
      const c = PERSONAL_YEAR_CARDS[n];
      expect(c.title.length).toBeLessThanOrEqual(26);
      expect(c.themes).toHaveLength(3);
      expect(c.statement.length).toBeLessThanOrEqual(56);
      const all = [c.title, ...c.themes, c.statement, ...Object.values(shareTexts(2027, n)), cardAlt(2027, n)].join(' ');
      expect(all).not.toMatch(/—|–|you will|destin|guarantee/i);
    }
  });

  it('uses Personal Year text without em dashes or forecasts, in every language', () => {
    const packs = [PERSONAL_YEAR, ...LOCALES.map((l) => contentFor(l).personalYear)];
    expect(new Set(packs.map((p) => p[1])).size).toBe(4); // English (cycleText and the en pack share it) and three translations
    for (const pack of packs)
      for (const n of PERSONAL_YEAR_NUMBERS) {
        expect(pack[n]).toBeTruthy();
        expect(pack[n]).not.toMatch(/—|–/);
      }
  });

  it('shows the reduction worked out', () => {
    expect(chain(2)).toBe('2');
    expect(chain(29)).toBe('29 → 2 + 9 = 11 → 1 + 1 = 2');
    expect(chain(2027)).toBe('2027 → 2 + 0 + 2 + 7 = 11 → 1 + 1 = 2');
  });

  it('gives a result with the neighboring years and twelve Personal Months', () => {
    const r = resultNumbers(7, 14, 2027);
    expect(r.personalYear).toBe(5);
    expect(r.neighbours).toEqual([4, 5, 6]);
    expect(r.months).toEqual([6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
