// Account > Settings > Bluesky for a signed-in administrator, with Supabase and /api/admin/bluesky answered by stubs.
// Usage: VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build
//        npx vite preview --port 4173 & node e2e/bluesky.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const PNG = process.env.CARD_PNG || 'public/icon-512.png';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'en-US' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
const violations = [];
const checks = [];
async function axe(name) {
  await page.waitForTimeout(700);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations) violations.push({ screen: name, id: v.id, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') });
}
const shot = name => page.screenshot({ path: `${out}/${name}.png` });
const expect = async (name, locator) => {
  try { await locator.waitFor({ timeout: 5000 }); checks.push(`ok: ${name}`); }
  catch { checks.push(`FAILED: ${name}`); }
};
async function pick(label, value) {
  await page.locator('.picker-field').filter({ hasText: label }).last().click();
  const sheet = page.locator('ion-modal.picker-sheet').last();
  const dt = sheet.locator('ion-datetime');
  await dt.waitFor();
  await page.waitForTimeout(400);
  await dt.evaluate((el, v) => { el.value = v; }, value);
  await sheet.getByRole('button', { name: 'Done' }).click();
  await page.waitForTimeout(400);
}

const user = { id: '9a000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'member@example.com', user_metadata: { full_name: 'Amelia Laurent' }, app_metadata: { provider: 'email' }, identities: [], created_at: '2026-01-01T00:00:00Z' };

let admin = true;
let settings = { enabled: false, perDay: 3 };
const calls = [];
const now = new Date();
const status = () => ({
  connected: true, handle: 'celestialatlas.app', connectedAt: '2026-12-16T08:00:00Z', enabled: settings.enabled, perDay: settings.perDay,
  lastError: null, today: now.toISOString().slice(0, 10),
  posts: [
    { id: 'a0000000-0000-4000-8000-000000000001', sign: 'leo', period: 'daily', day: '2026-12-16', slot_at: '2026-12-16T19:12:00Z', manual: false, status: 'planned', error: null, post_url: null, posted_at: null },
    { id: 'a0000000-0000-4000-8000-000000000002', sign: 'pisces', period: 'daily', day: '2026-12-16', slot_at: '2026-12-16T11:40:00Z', manual: false, status: 'posted', error: null, post_url: 'https://bsky.app/profile/celestialatlas.app/post/3abc', posted_at: '2026-12-16T11:40:30Z' },
    { id: 'a0000000-0000-4000-8000-000000000003', sign: 'aries', period: 'daily', day: '2026-12-15', slot_at: '2026-12-15T21:05:00Z', manual: false, status: 'failed', error: 'com.atproto.repo.createRecord 500', post_url: null, posted_at: null },
  ],
});
await page.route('**/api/admin/bluesky', async route => {
  const body = route.request().postDataJSON();
  calls.push(body.action);
  const json = (b, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
  if (!admin) return json({ code: 'FORBIDDEN', error: 'Administrators only.' }, 403);
  if (body.action === 'status') return json(status());
  if (body.action === 'settings') { settings = { ...settings, ...Object.fromEntries(Object.entries(body).filter(([k]) => k !== 'action')) }; return json({ ok: true }); }
  if (body.action === 'preview') return json({ text: '♈︎ Aries · Daily horoscope\nWednesday, December 16\n\nA sample overview.\n\nFull reading: celestialatlas.app\n\n#Aries #astrology #horoscope #dailyhoroscope', alt: 'Celestial Atlas daily horoscope card for Aries.', link: 'https://www.celestialatlas.app/horoscope?sign=aries', image: '/api/og/horoscope?sign=aries&period=daily&d=2026-12-16&lang=en&format=portrait' });
  return json({ ok: true });
});
await page.route('**/api/og/horoscope**', route => route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(PNG) }));

await page.route('https://auth.test/**', async route => {
  const url = new URL(route.request().url());
  const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  if (url.pathname === '/auth/v1/user') return json(user);
  if (url.pathname === '/rest/v1/rpc/atlas_membership') return json({ plan: 'premium', status: 'active' });
  if (url.pathname.startsWith('/rest/v1/')) return json([]);
  return json({});
});

// A signed-in session and the member's own chart on the device.
await page.goto(BASE);
await page.evaluate(u => {
  const b64 = o => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, exp, role: 'authenticated', aud: 'authenticated' })}.sig`;
  localStorage.setItem('CapacitorStorage.sb-auth-auth-token', JSON.stringify({ access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp, user: u }));
  localStorage.setItem('CapacitorStorage.atlas_owner', JSON.stringify(u.id));
  localStorage.setItem('CapacitorStorage.atlas_profile', JSON.stringify({
    name: 'Amelia Rose Laurent', date: '1991-07-28', time: '06:45', timeUnknown: false,
    place: { id: 3035681, name: 'Avignon', region: "Provence-Alpes-Côte d'Azur", country: 'France', lat: 43.9493, lon: 4.8055, timeZone: 'Europe/Paris' },
  }));
}, user);


await page.goto(`${BASE}profile/settings`);
await expect('Administration › Bluesky item for an administrator', page.locator('ion-item').filter({ hasText: 'Bluesky' }));
await page.locator('ion-item').filter({ hasText: 'Bluesky' }).click();
await expect('Bluesky screen', page.getByRole('heading', { name: 'Bluesky', level: 1 }));
await expect('connected account', page.getByText('@celestialatlas.app'));
await expect('planned post with Skip', page.locator('ion-item').filter({ hasText: 'Leo · Daily' }).getByText('Skip'));
await expect('failed post with Retry', page.locator('ion-item').filter({ hasText: 'Aries · Daily' }).getByText('Retry'));
await axe('bluesky'); await shot('B1-bluesky');
await page.locator('ion-toggle').filter({ hasText: 'Post automatically' }).click();
await page.waitForTimeout(500);
checks.push(settings.enabled === true ? 'ok: switch saves enabled' : 'FAILED: switch did not save');
await page.getByRole('button', { name: 'Preview' }).click();
await expect('preview text', page.getByText('A sample overview.'));
await expect('preview card', page.locator('img[alt^="Celestial Atlas daily horoscope card"]'));
await axe('bluesky-preview'); await shot('B2-preview');

// Not an administrator: no menu item, and the screen says so.
admin = false;
await page.goto(`${BASE}profile/settings`);
await page.waitForTimeout(1200);
checks.push((await page.locator('ion-item').filter({ hasText: 'Bluesky' }).count()) === 0 ? 'ok: no Bluesky item for members' : 'FAILED: Bluesky item shown to a member');
await page.goto(`${BASE}bluesky`);
await expect('members see the administrators-only note', page.getByText('This page is for administrators.'));

console.log(checks.join('\n'));
console.log(`calls: ${calls.join(', ')}`);
console.log(violations.length ? `axe: ${JSON.stringify(violations)}` : 'axe: no violations');
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'page errors: none');
await browser.close();
if (checks.some(c => c.startsWith('FAILED')) || violations.length || errors.length) process.exit(1);
