import { describe, expect, it } from 'vitest';
import { homeHtml, legalHtml, privacyHtml } from '../prerender';
import { en } from '../src/i18n/strings';

describe('static public pages', () => {
  it('describes the app on the home page without loading the app', () => {
    const html = homeHtml();
    expect(html).toContain('id="features"');
    expect(html).toContain('<h1>Celestial Atlas</h1>');
    expect(html).toContain('Celestial Atlas is an astrology, numerology and tarot app.');
    expect(html).toContain('operated by Crucible Insight LLC');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/terms"');
    expect(html).toContain('href="/today"');
    expect(html).not.toMatch(/type="module"|\/assets\//);
  });
  it('writes the full privacy policy as a standalone page', () => {
    const html = privacyHtml();
    for (const h of ['1. Who we are', '2. What we collect and why', 'Google user data', '8. Deleting your account', '13. Contact'])
      expect(html).toContain(h);
    expect(html).toContain('Limited Use');
    expect(html).toContain('Crucible Insight LLC');
    expect(html).not.toMatch(/<script/i);
  });
  it('writes the terms from the app strings', () => {
    const html = legalHtml('terms');
    for (const s of en.legal.terms.sections) expect(html).toContain(s.h);
  });
  it('escapes policy text', () => {
    expect(legalHtml('terms')).not.toMatch(/<script/i);
  });
});
