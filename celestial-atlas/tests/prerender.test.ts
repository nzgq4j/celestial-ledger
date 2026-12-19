import { describe, expect, it } from 'vitest';
import { homeHtml, intentionsHtml, legalHtml, privacyHtml, supportHtml } from '../prerender';
import { en } from '../src/i18n/strings';

describe('static public pages', () => {
  it('describes the app on the home page without loading the app', () => {
    const html = homeHtml();
    expect(html).toContain('id="features"');
    expect(html).toContain('<h1>Celestial Atlas</h1>');
    expect(html).toContain('Celestial Atlas is an astrology, numerology and tarot app.');
    expect(html).not.toContain('operated by Crucible Insight LLC');
    expect(html).not.toContain('About Celestial Atlas');
    expect(html).toContain('href="/intentions"');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/terms"');
    expect(html).toContain('href="/m/today"');
    expect(html).toContain('href="/support"');
    expect(html).not.toContain('href="/today"');
    expect(html).not.toMatch(/type="module"|\/assets\//);
    for (const code of ['en', 'es', 'fr', 'de']) expect(html).toContain(`href="/m/today?lang=${code}"`);
    // The home page always shows; it never sends visitors into the app.
    expect(html).not.toMatch(/<script/i);
  });

  it('has a Product Hunt section with the launch date and the launch page link', () => {
    const html = homeHtml();
    expect(html).toContain('id="product-hunt"');
    expect(html).toContain('Tuesday, December 22, 2026, at 12:01 AM Pacific time');
    expect(html).toContain(
      'href="https://www.producthunt.com/products/celestial-atlas-astrology-and-tarot?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-celestial-atlas-astrology-and-tarot" target="_blank" rel="noopener noreferrer">Celestial Atlas on Product Hunt</a>',
    );
    expect(html).not.toContain('api.producthunt.com');
    expect(html).toContain('src="/site/product-hunt-today.webp"');
  });
  it('writes the full privacy policy as a standalone page', () => {
    const html = privacyHtml();
    for (const h of ['1. Who we are', '2. What we collect and why', 'Google user data', '8. Deleting your account', '13. Contact'])
      expect(html).toContain(h);
    expect(html).toContain('Limited Use');
    expect(html).toContain('Crucible Insight LLC');
    expect(html).not.toMatch(/<script/i);
  });
  it('writes a support page with questions, billing and contact', () => {
    const html = supportHtml();
    for (const id of ['getting-started', 'account', 'billing', 'privacy', 'contact'])
      expect(html).toContain(`id="${id}"`);
    expect(html).toContain('How do I cancel?');
    expect(html).toContain('mailto:admin@crucibleinsight.com');
    expect(html).toContain('href="/m/today"');
    expect(html).not.toMatch(/<script|type="module"|\/assets\//);
  });
  it('explains intentions with screenshots', () => {
    const html = intentionsHtml();
    expect(html).toContain('<h1>Intentions</h1>');
    for (const img of ['intentions-today', 'intentions-set', 'intentions-reading', 'intentions-timeline', 'intentions-actions'])
      expect(html).toMatch(new RegExp(`src="/site/${img}\\.webp"[^>]*alt="[^"]+"`));
    for (const d of Object.values(en.intentions.durations)) expect(html.toLowerCase()).toContain(d.toLowerCase());
    expect(html).toContain('Nothing in Celestial Atlas predicts, scores or judges');
    expect(html).not.toMatch(/<script|type="module"|\/assets\//);
  });
  it('writes the terms from the app strings', () => {
    const html = legalHtml('terms');
    for (const s of en.legal.terms.sections) expect(html).toContain(s.h);
  });
  it('escapes policy text', () => {
    expect(legalHtml('terms')).not.toMatch(/<script/i);
  });
});
