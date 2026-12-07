import { describe, expect, it } from 'vitest';
import { homeHtml, legalHtml } from '../prerender';
import { en } from '../src/i18n/strings';

describe('static public pages', () => {
  it('describes the app on the home page without loading the app', () => {
    const html = homeHtml();
    expect(html).toContain('What the app does');
    expect(html).toContain('Celestial Atlas is an astrology, numerology and tarot app.');
    expect(html).toContain('does not use Google APIs for AI image generation');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/terms"');
    expect(html).toContain('href="/today"');
    expect(html).not.toMatch(/type="module"|\/assets\//);
  });
  it('writes every policy section as a standalone page', () => {
    const html = legalHtml('privacy');
    for (const s of en.legal.privacy.sections) expect(html).toContain(s.h);
    expect(html).toContain('Limited Use');
    expect(html).not.toMatch(/<script/i);
  });
  it('escapes policy text', () => {
    expect(legalHtml('terms')).not.toMatch(/<script/i);
  });
});
