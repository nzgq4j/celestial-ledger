// The Credits page must match what ships. Regenerate with
// `node scripts/credits/build.mjs` after changing dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import pkg from '../../package.json';
import credits from './credits.json';

const root = path.resolve(import.meta.dirname, '../..');
const installed = (name: string): string =>
  (JSON.parse(fs.readFileSync(path.join(root, 'node_modules', name, 'package.json'), 'utf8')) as { version: string }).version;

describe('credits', () => {
  it('lists the installed version of every credited package', () => {
    for (const p of [...credits.web, credits.astronomy]) expect(`${p.name} ${p.version}`).toBe(`${p.name} ${installed(p.name)}`);
    for (const f of credits.fonts) expect(`${f.name} ${f.version}`).toBe(`${f.name} ${installed(`@fontsource/${f.name.toLowerCase().replace(/ /g, '-')}`)}`);
  });

  it('credits every runtime dependency of the app', () => {
    const credited = new Set([
      ...credits.web.map(p => p.name),
      credits.astronomy.name,
      ...credits.fonts.map(f => `@fontsource/${f.name.toLowerCase().replace(/ /g, '-')}`),
    ]);
    const missing = Object.keys(pkg.dependencies).filter(d => !credited.has(d));
    expect(missing).toEqual([]);
  });

  it('names a licence and a copyright line for every entry', () => {
    const names = new Set([...Object.keys(credits.licences), 'androidSdk', 'ccby4']);
    for (const p of [...credits.web, ...credits.fonts, credits.astronomy]) {
      expect(names.has(p.licence), p.name).toBe(true);
      expect(p.copyright, p.name).toMatch(/copyright/i);
    }
    for (const g of credits.android) {
      expect(g.libraries.length, g.name).toBeGreaterThan(0);
      for (const l of g.libraries) expect(names.has(l.licence), l.id).toBe(true);
    }
    for (const l of Object.values(credits.licences)) expect(l.text.length).toBeGreaterThan(400);
  });

  it('ships the Google library notices the page counts', () => {
    const notices = JSON.parse(fs.readFileSync(path.join(root, 'public/licenses/android-notices.json'), 'utf8')) as {
      components: { name: string; texts: number[] }[];
      texts: string[];
    };
    expect(notices.components.length).toBe(credits.googleComponents);
    for (const c of notices.components) for (const t of c.texts) expect(notices.texts[t]?.length, c.name).toBeGreaterThan(0);
  });
});
