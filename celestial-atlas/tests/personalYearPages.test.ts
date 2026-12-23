import { describe, expect, it } from 'vitest';
import { personalYearPages } from '../personal-year-pages';
import { CAMPAIGN_2027 } from '../src/campaigns/personalYear';

const page = (title: string, description: string, body: string, head = '') =>
  `<html><head><title>${title}</title><meta name="description" content="${description}">${head}</head><body>${body}</body></html>`;

describe('Personal Year campaign pages', () => {
  it('writes the calculator page, not indexed while unpublished', () => {
    const [calc] = personalYearPages(page, '/assets/pycalc-test.js');
    expect(calc.path).toBe('/personal-year-calculator');
    expect(calc.published).toBe(false);
    expect(calc.html).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(calc.html).toContain('<link rel="canonical" href="https://www.celestialatlas.app/personal-year-calculator" />');
    expect(calc.html).toContain('<script type="module" src="/assets/pycalc-test.js"></script>');
    expect(calc.html).toContain('data-py-calculator');
    // the year choice and the general preview card; no number of anyone's
    expect(calc.html).toMatch(/<select id="py-year"[^>]*><option value="2026">2026<\/option><option value="2027" selected>/);
    expect(calc.html).toContain('/api/og/personal-year?year=2027&amp;format=landscape');
  });

  it('drops noindex once the calculator is marked published', () => {
    const [calc] = personalYearPages(page, '/a.js', { ...CAMPAIGN_2027, published: { ...CAMPAIGN_2027.published, calculator: true } });
    expect(calc.html).not.toContain('noindex');
  });

  it('asks only for birth month and day, with labels', () => {
    const [calc] = personalYearPages(page, '/a.js');
    expect(calc.html).toContain('<label class="py-label" for="py-month">Birth month</label>');
    expect(calc.html).toContain('<label class="py-label" for="py-day">Birth day</label>');
    expect(calc.html).not.toMatch(/name="(name|email|birthyear|time)"/);
    expect(calc.html).not.toMatch(/—/);
  });
});
