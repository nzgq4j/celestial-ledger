// Drives More › Reading Room in the built app with stubbed article data (test content, not
// articles): the section's place in the menu, search, categories, tags, an article, links
// between articles, the empty and error states, and axe checks.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/reading.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); // the preinstalled Playwright resolves through require()
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';

const card = (id, slug, title, pillar, tags) => ({
  id, slug, title, subtitle: `Test subtitle for ${title}.`, excerpt: `Test excerpt for ${title}.`, pillar, tags,
  datePublished: '2027-01-05', dateModified: null, minutes: 4, image: null,
});
const first = card('CA-901', 'test-first', 'Test article on ephemerides', 2, ['Ephemeris', 'Test Tag']);
const second = card('CA-902', 'test-second', 'Test article on Life Path numbers', 4, ['Numerology']);
const views = {
  'test-first': {
    ...first, author: { name: 'Test Author', url: null }, cta: 'Test call to action.', mediumUrl: null,
    toc: [{ id: 'one', text: 'One' }, { id: 'two', text: 'Two' }, { id: 'three', text: 'Three' }],
    related: [second],
    html: '<p>Opening text. See <a href="/reading-room/test-second" data-article="CA-902">the numbers article</a>.</p><h2 id="one">One</h2><p>Text.</p><h2 id="two">Two</h2><div class="table"><table><thead><tr><th scope="col">Term</th></tr></thead><tbody><tr><td>Orb</td></tr></tbody></table></div><h2 id="three">Three</h2><blockquote><p>Quote.</p></blockquote>',
  },
  'test-second': { ...second, author: { name: 'Test Author', url: null }, cta: null, mediumUrl: null, toc: [], related: [], html: '<p>Second body.</p>' },
};
let index = { articles: [first, second] };
let failIndex = false;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'en-US' });
await ctx.route('**/reading-room/*.json', route => {
  const name = new URL(route.request().url()).pathname.split('/').pop().replace(/\.json$/, '');
  if (name === 'articles') return failIndex ? route.fulfill({ status: 503, body: '' }) : route.fulfill({ json: index });
  return views[name] ? route.fulfill({ json: views[name] }) : route.fulfill({ status: 404, body: '' });
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !/503|404/.test(m.text())) errors.push(m.text()); });
const violations = [];
async function axe(name) {
  await page.waitForTimeout(900);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations) violations.push({ screen: name, id: v.id, nodes: v.nodes.length, help: v.help, sample: v.nodes[0]?.target?.join(' ') });
}
const shot = name => page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
let failures = 0;
const check = async (label, fn) => {
  try { await fn(); console.log(`ok   ${label}`); } catch (e) { failures++; console.log(`FAIL ${label}: ${String(e).split('\n')[0]}`); }
};
async function pick(label, value) {
  await page.locator('.picker-field').filter({ hasText: label }).click();
  const sheet = page.locator('ion-modal.picker-sheet').last();
  const dt = sheet.locator('ion-datetime');
  await dt.waitFor();
  await page.waitForTimeout(400);
  await dt.evaluate((el, v) => { el.value = v; }, value);
  await sheet.getByRole('button', { name: 'Done' }).click();
  await page.waitForTimeout(500);
}

// A test chart, so the app opens.
await page.goto(BASE);
await page.getByText('Build my atlas').click();
await page.locator('ion-input').filter({ hasText: 'Full birth name' }).locator('input').fill('Test Person');
await page.getByRole('button', { name: 'Continue' }).click();
await pick('Date of birth', '1991-07-28');
await pick('Time of birth', '2000-01-01T06:45:00');
await page.getByRole('button', { name: 'Continue' }).click();
await page.locator('ion-searchbar input').fill('Avignon');
await page.locator('ion-item[button]').filter({ hasText: 'Avignon' }).first().click();
await page.getByRole('button', { name: 'Create my atlas' }).click();
// Onboarding ends on the Sun sign horoscope.
await page.locator('#atlas-tabbar').waitFor();

const tabbar = page.locator('#atlas-tabbar');
await check('the menu bar says More', () => tabbar.getByText('More', { exact: true }).waitFor({ timeout: 3000 }));
await tabbar.getByText('More', { exact: true }).click();

await check('Reading Room is second in the More menu', async () => {
  const more = page.locator('nav[aria-label="Account sections"] ion-select');
  await more.waitFor({ timeout: 4000 });
  const labels = await more.locator('ion-select-option').allTextContents();
  if (labels[1]?.trim() !== 'Reading Room') throw new Error(labels.join(' | '));
});
await page.locator('nav[aria-label="Account sections"] ion-select').click();
await page.locator('ion-action-sheet button').filter({ hasText: 'Reading Room' }).first().click();
await check('address is /m/profile/reading', async () => { await page.waitForURL(/\/m\/profile\/reading$/); });
await check('articles listed by category', async () => {
  await page.getByRole('heading', { name: 'Astronomical and computational foundations' }).waitFor({ timeout: 4000 });
  await page.getByRole('heading', { name: 'Numerology and numerical symbolism' }).waitFor();
});
await axe('reading-room'); await shot('reading-01-index');

await page.locator('ion-searchbar input').fill('life path');
await check('search narrows the list', async () => {
  await page.getByRole('status').getByText('Articles: 1').waitFor({ timeout: 3000 });
  if (await page.getByRole('link', { name: 'Test article on ephemerides' }).count()) throw new Error('unmatched article still shown');
});
await page.getByRole('button', { name: 'Show all articles' }).click();
await page.getByRole('button', { name: 'Numerology and numerical symbolism' }).click();
await check('category filter', async () => {
  await page.getByRole('status').getByText('Articles: 1').waitFor({ timeout: 3000 });
  await page.getByRole('link', { name: 'Test article on Life Path numbers' }).waitFor();
});
await page.getByRole('button', { name: 'Show all articles' }).click();
await page.getByRole('button', { name: '#Test Tag' }).click();
await check('tag filter', async () => {
  await page.getByRole('status').getByText(/Articles: 1 · Tagged “Test Tag”/).waitFor({ timeout: 3000 });
});
await axe('reading-room-filtered');
await page.getByRole('button', { name: 'Show all articles' }).click();

await page.getByRole('link', { name: 'Test article on ephemerides' }).click();
await check('article opens at /m/reading/<slug>', async () => {
  await page.waitForURL(/\/m\/reading\/test-first$/);
  await page.getByRole('heading', { level: 1, name: 'Test article on ephemerides' }).waitFor();
  await page.getByText('In this article').waitFor();
  await page.getByText('Related reading').waitFor();
});
await axe('reading-article'); await shot('reading-02-article');

await page.getByRole('link', { name: 'the numbers article' }).click();
await check('inline cross-link opens the other article in the app', async () => {
  await page.waitForURL(/\/m\/reading\/test-second$/);
  await page.getByRole('heading', { level: 1, name: 'Test article on Life Path numbers' }).waitFor();
});
await page.getByRole('button', { name: 'Back' }).click();
await check('Back returns to the first article', () => page.waitForURL(/\/m\/reading\/test-first$/));
await page.getByRole('button', { name: '#Ephemeris' }).click();
await check('a tag on an article opens the filtered Reading Room', async () => {
  await page.waitForURL(/\/m\/profile\/reading$/);
  await page.getByRole('status').getByText(/Tagged “Ephemeris”/).waitFor({ timeout: 3000 });
});

await page.goto(`${BASE}m/reading/no-such-article`);
await check('missing article message', () => page.getByText('This article isn’t available.').waitFor({ timeout: 6000 }));

index = { articles: [] };
await page.goto(`${BASE}m/profile/reading`);
await check('empty state', () => page.getByText('The first articles are being written.', { exact: false }).waitFor({ timeout: 6000 }));
await axe('reading-room-empty');
failIndex = true;
await page.goto(`${BASE}m/profile/reading`);
await check('error state with retry', async () => {
  await page.getByText('The Reading Room couldn’t load.', { exact: false }).waitFor({ timeout: 6000 });
  failIndex = false;
  index = { articles: [first] };
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.getByRole('link', { name: 'Test article on ephemerides' }).waitFor({ timeout: 3000 });
});

await check('no page errors', async () => { if (errors.length) throw new Error(errors.join(' | ')); });
console.log(violations.length ? `axe: ${JSON.stringify(violations, null, 1)}` : 'axe: no violations');
await browser.close();
process.exit(failures || violations.length ? 1 : 0);
