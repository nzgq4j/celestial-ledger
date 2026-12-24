import { describe, expect, it } from 'vitest';
import { CAMPAIGN_2027 } from './personalYear';
import { campaignNumber, energyMonthHref, energyMonthParam, promotionActive, publishedNumberPath } from './promotion';

describe('Personal Year promotion', () => {
  it('runs from the start to the end date, inclusive, in local time', () => {
    expect(promotionActive(CAMPAIGN_2027, new Date(2026, 11, 25, 23, 59))).toBe(false);
    expect(promotionActive(CAMPAIGN_2027, new Date(2026, 11, 26, 0, 1))).toBe(true);
    expect(promotionActive(CAMPAIGN_2027, new Date(2027, 2, 31, 23, 0))).toBe(true);
    expect(promotionActive(CAMPAIGN_2027, new Date(2027, 3, 1, 0, 0))).toBe(false);
    expect(promotionActive({ ...CAMPAIGN_2027, promotion: { ...CAMPAIGN_2027.promotion, featured: false } }, new Date(2027, 0, 5))).toBe(false);
  });

  it('works out the campaign year number from a birth date, whatever the birth year', () => {
    expect(campaignNumber(CAMPAIGN_2027, '1990-07-14')).toBe(5);
    expect(campaignNumber(CAMPAIGN_2027, '2004-02-29')).toBe(6);
    expect(campaignNumber(CAMPAIGN_2027, '1985-11-29')).toBe(6);
    for (const bad of [null, undefined, '', '1990-13-01', '1990-02-30', '14/07/1990']) expect(campaignNumber(CAMPAIGN_2027, bad)).toBeNull();
  });

  it('links to a number page only once it is published', () => {
    const draft = { ...CAMPAIGN_2027, published: { ...CAMPAIGN_2027.published, numbers: { ...CAMPAIGN_2027.published.numbers, 5: false as const } } };
    expect(publishedNumberPath(draft, 5)).toBeNull();
    expect(publishedNumberPath(CAMPAIGN_2027, 5)).toBe('/numerology/2027/personal-year-5');
  });

  it('reads an Energy Calendar month from a link and refuses anything else', () => {
    expect(energyMonthParam('?energy=2027-03')).toBe('2027-03');
    expect(energyMonthParam(new URL(`https://x.test${energyMonthHref('2027-12')}`).search)).toBe('2027-12');
    for (const bad of ['', '?energy=2027-13', '?energy=2027-3', '?energy=1800-01', '?energy=<script>', '?other=2027-03']) expect(energyMonthParam(bad)).toBeNull();
  });
});
