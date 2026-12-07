import { describe, expect, it } from 'vitest';
import { landingHtml, legalHtml, withContent } from '../prerender';
import { en } from '../src/i18n/strings';

const SHELL = '<html><head><title>x</title></head><body><div id="root"></div></body></html>';

describe('prerendered pages', () => {
  it('describes the app on the home page without signing in', () => {
    const html = landingHtml();
    expect(html).toContain('What the app does');
    expect(html).toContain('does not use Google APIs to generate any images');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('href="/terms"');
  });
  it('writes every policy section', () => {
    const html = legalHtml('privacy');
    for (const s of en.legal.privacy.sections) expect(html).toContain(s.h);
    expect(html).toContain('Limited Use');
  });
  it('fills #root and can replace its own content', () => {
    const once = withContent(SHELL, '<p>A</p>');
    expect(once).toContain('<div id="root"><!--prerender-->');
    const twice = withContent(once, '<p>B</p>');
    expect(twice).toContain('<p>B</p>');
    expect(twice).not.toContain('<p>A</p>');
  });
  it('escapes policy text', () => {
    expect(legalHtml('terms')).not.toMatch(/<script/i);
  });
});
