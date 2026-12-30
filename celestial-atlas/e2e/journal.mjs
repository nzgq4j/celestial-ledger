// Journal entries stay open: an entry the member opens must not close by itself when the app updates
// (a badge earned by reopening it, a saved note). Run against a demo build:
//   npm run build && npx vite preview --port 4173
//   node e2e/journal.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // the preinstalled Playwright resolves through require()

const BASE = (process.env.BASE_URL || 'http://localhost:4173').replace(/\/$/, '');
const failures = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-US' });
await ctx.addInitScript(() => {
  const set = (k, v) => localStorage.getItem(`CapacitorStorage.${k}`) ?? localStorage.setItem(`CapacitorStorage.${k}`, JSON.stringify(v));
  const ago = days => new Date(Date.now() - days * 86_400_000).toISOString();
  set('atlas_profile', {
    name: 'Amelia Rose Laurent', date: '1991-07-28', time: '06:45', timeUnknown: false,
    place: { id: 3035681, name: 'Avignon', region: 'Provence', country: 'France', lat: 43.9493, lon: 4.8055, timeZone: 'Europe/Paris' },
  });
  // Tonight's Moon check-in is already done, so its window does not cover Today.
  set('atlas_moon', { nights: 9, lastDay: new Date().toLocaleDateString('en-CA'), fullUntil: null, signs: [4, 10], rounds: 0, stars: Array(12).fill(0), taskWindow: null, tasksDone: [], tasksOpen: true, shown: 7 });
  set('atlas_journal', [
    { id: 3, type: 'Tarot', title: 'Recent entry', body: 'Recent text', date: ago(1) },
    { id: 2, type: 'Tarot', title: 'Week-old entry', body: 'Week-old text', date: ago(8) },
    { id: 1, type: 'Tarot', title: 'Month-old entry', body: 'Month-old text', date: ago(31) },
  ]);
});
const page = await ctx.newPage();
page.on('pageerror', e => failures.push(`page error: ${e.message}`));

const entry = id => page.locator(`ion-accordion[data-entry="${id}"]`);
const tap = id => entry(id).locator('ion-item').first().click();
/** Which entries are open once the list has been still for a while. */
const expectOpen = async (name, ids) => {
  await page.waitForTimeout(1200);
  const open = await page.locator('ion-accordion[data-entry]').evaluateAll(all =>
    all.filter(a => a.classList.contains('accordion-expanded')).map(a => Number(a.dataset.entry)));
  const ok = JSON.stringify(open) === JSON.stringify(ids);
  console.log(`${ok ? 'ok' : 'FAILED'}: ${name}${ok ? '' : ` (open: ${JSON.stringify(open)})`}`);
  if (!ok) failures.push(name);
};

await page.goto(`${BASE}/m/profile`);
await entry(1).waitFor();
await page.waitForTimeout(1500);

await expectOpen('every entry starts closed', []);
await tap(1);
await page.getByText('Badge earned: Second Look').first().waitFor({ timeout: 5000 });
await expectOpen('a month-old entry stays open when it earns Second Look', [1]);
await tap(1);
await expectOpen('a second tap closes it', []);
await tap(2);
await expectOpen('a week-old entry opens', [2]);
await tap(3);
await expectOpen('opening another entry closes the first', [3]);

await entry(3).getByText('Add a note').click();
await entry(3).locator('[data-note-editor] textarea').first().fill('A note to keep.');
await entry(3).getByText('Save note').click();
await entry(3).getByText('A note to keep.').first().waitFor({ timeout: 5000 });
await expectOpen('the entry stays open after its note is saved', [3]);

// Saved to journal opens its entry, and still does after the member has closed that entry.
await page.locator('ion-tab-button').first().click();
await page.getByText('Save to journal').first().click();
const saved = page.locator('.journal-saved').first();
await saved.click();
await page.waitForTimeout(1500);
const newId = Number(await page.locator('ion-accordion[data-entry]').first().getAttribute('data-entry'));
await expectOpen('Saved to journal opens the new entry', [newId]);
await tap(newId);
await expectOpen('the new entry can be closed', []);
await page.locator('ion-tab-button').first().click();
await saved.click();
await expectOpen('Saved to journal opens it again', [newId]);

await browser.close();
if (failures.length) {
  console.error(`${failures.length} failed`);
  process.exit(1);
}
console.log('journal checks passed');
