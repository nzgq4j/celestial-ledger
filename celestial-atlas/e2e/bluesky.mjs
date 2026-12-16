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
const user = { id: '9a000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'member@example.com', user_metadata: { full_name: 'Amelia Laurent' }, app_metadata: { provider: 'email' }, identities: [], created_at: '2026-01-01T00:00:00Z' };

let admin = true;
let settings = { enabled: false, kinds: { horoscope: { on: true, perDay: 3 }, tarot: { on: false, perDay: 1 }, numerology: { on: false, perDay: 1 } } };
const calls = [];
const posted = [];
// Posts around today (UTC): today posted by hand and planned, yesterday failed, the next days planned.
const DAY = 86_400_000;
const dayOf = off => new Date(Date.now() + off * DAY).toISOString().slice(0, 10);
const at = (off, hh) => `${dayOf(off)}T${hh}:00Z`;
let n = 0;
const post = (off, sign, status, hh, extra = {}) => ({
  id: `a0000000-0000-4000-8000-${String(++n).padStart(12, '0')}`, kind: 'horoscope', sign, subject: null, period: 'daily', day: dayOf(off), slot_at: at(off, hh), manual: false,
  status, error: null, post_url: null, posted_at: null, ...extra,
});
const posts = [
  post(0, 'aries', 'posted', '09:32', { manual: true, post_url: 'https://bsky.app/profile/celestialatlas.app/post/3abc', posted_at: at(0, '09:32') }),
  post(0, 'leo', 'planned', '23:58'),
  post(-1, 'pisces', 'failed', '21:05', { error: 'com.atproto.repo.createRecord 500' }),
  post(1, 'virgo', 'planned', '04:10'), post(1, 'libra', 'planned', '12:40'), post(1, 'scorpio', 'planned', '19:20'),
  post(2, 'cancer', 'planned', '06:00'), post(2, 'gemini', 'skipped', '14:00'),
  post(0, null, 'posted', '10:15', { kind: 'tarot', subject: 'cat:major-0', post_url: 'https://bsky.app/profile/celestialatlas.app/post/3def', posted_at: at(0, '10:15') }),
  post(0, null, 'planned', '23:20', { kind: 'numerology', subject: 'lifePath:7' }),
];
const status = () => ({
  connected: true, handle: 'celestialatlas.app', connectedAt: '2026-12-16T08:00:00Z', enabled: settings.enabled, perDay: settings.kinds.horoscope.perDay, kinds: settings.kinds,
  lastError: null, today: dayOf(0), posts,
});
await page.route('**/api/admin/bluesky', async route => {
  const body = route.request().postDataJSON();
  calls.push(body.action);
  const json = (b, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
  if (!admin) return json({ code: 'FORBIDDEN', error: 'Administrators only.' }, 403);
  if (body.action === 'status') return json(status());
  if (body.action === 'calendar') return json({ posts: posts.filter(p => p.day >= body.from && p.day <= body.to) });
  if (body.action === 'settings') {
    if (body.enabled !== undefined) settings.enabled = body.enabled;
    for (const [k, v] of Object.entries(body.kinds ?? {})) settings.kinds[k] = { ...settings.kinds[k], ...v };
    return json({ ok: true });
  }
  if (body.action === 'post' || body.action === 'publish') { posted.push(body); return json({ url: 'https://bsky.app/profile/celestialatlas.app/post/3new' }); }
  if (body.action === 'preview' && body.kind === 'tarot') return json({ kind: 'tarot', subject: body.subject ?? 'traditional:major-1', text: '✦ Tarot card of the day · The Magician\nWednesday, December 16, 2026\n\nYou already have every tool you need.\n\nDraw your own: celestialatlas.app\n\n#tarot #tarotcard #cardoftheday #TheMagician', alt: 'Celestial Atlas tarot card of the day: The Magician, upright, from the Traditional deck.', link: 'https://www.celestialatlas.app/tarot?spread=daily&deck=traditional&cards=major-1&lang=en', image: '/api/og/tarot?spread=daily&deck=traditional&cards=major-1&lang=en&format=portrait' });
  if (body.action === 'preview') return json({ kind: 'horoscope', subject: null, text: '♈︎ Aries · Daily horoscope\nWednesday, December 16\n\nA sample overview.\n\nFull reading: celestialatlas.app\n\n#Aries #astrology #horoscope #dailyhoroscope', alt: 'Celestial Atlas daily horoscope card for Aries.', link: 'https://www.celestialatlas.app/horoscope?sign=aries', image: '/api/og/horoscope?sign=aries&period=daily&d=2026-12-16&lang=en&format=portrait' });
  return json({ ok: true });
});
await page.route('**/api/og/{horoscope,tarot}**', route => route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(PNG) }));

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
await expect('calendar shows the month', page.getByRole('button', { name: /Next month/ }));
await expect('today lists the post made by hand', page.locator('ion-item').filter({ hasText: 'Aries · Daily · by hand' }).getByText('Open'));
await expect('today lists the planned post with Skip', page.locator('ion-item').filter({ hasText: 'Leo · Daily' }).getByText('Skip'));
await expect('planned post has Post now', page.locator('ion-item').filter({ hasText: 'Leo · Daily' }).getByText('Post now'));
await page.locator('ion-item').filter({ hasText: 'Leo · Daily' }).getByText('Post now').click();
await expect('Post now asks first', page.locator('ion-alert').getByText(/Leo daily horoscope, planned for 23:58 UTC/));
await page.locator('ion-alert button').filter({ hasText: 'Post' }).last().click();
await page.waitForTimeout(600);
checks.push(posted.at(-1)?.action === 'publish' && posted.at(-1)?.id === posts[1].id ? 'ok: Post now publishes the planned post' : `FAILED: publish ${JSON.stringify(posted)}`);
await expect('today lists the tarot post', page.locator('ion-item').filter({ hasText: 'Tarot · The Fool (The Whimsical Cats)' }).getByText('Open'));
await expect('today lists the numerology post', page.locator('ion-item').filter({ hasText: 'Numerology · Life Path 7' }).getByText('Skip'));
await expect('tarot and numerology switches', page.locator('ion-toggle').filter({ hasText: 'Tarot' }));
await axe('bluesky'); await shot('B1-bluesky');
const calendar = page.locator('section[aria-labelledby="bsky-calendar"]');
await calendar.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
await calendar.screenshot({ path: `${out}/B3-calendar.png` });
// Tomorrow: three planned posts (tomorrow may fall in next month; move there if so).
const tomorrow = dayOf(1);
if (tomorrow.slice(0, 7) !== dayOf(0).slice(0, 7)) await page.getByRole('button', { name: 'Next month' }).click();
await page.getByRole('button', { name: new RegExp(`^\\w+ ${Number(tomorrow.slice(8))} .*Virgo planned, Libra planned, Scorpio planned`) }).click();
await expect('tomorrow lists three planned posts', page.locator('ion-item').filter({ hasText: 'Scorpio · Daily' }));
checks.push((await page.locator('ion-item').filter({ hasText: 'Planned' }).count()) === 3 ? 'ok: three planned tomorrow' : 'FAILED: tomorrow count');
if (dayOf(-1).slice(0, 7) === tomorrow.slice(0, 7)) {
  await page.getByRole('button', { name: /Pisces failed/ }).click();
  await expect('failed post with Retry', page.locator('ion-item').filter({ hasText: 'Pisces · Daily' }).getByText('Retry'));
}
await axe('bluesky-calendar');
await page.locator('ion-toggle').filter({ hasText: 'Post automatically' }).click();
await page.waitForTimeout(500);
checks.push(settings.enabled === true ? 'ok: switch saves enabled' : 'FAILED: switch did not save');
await page.getByRole('button', { name: 'Preview' }).click();
await expect('preview text', page.getByText('A sample overview.'));
await expect('preview card', page.locator('img[alt^="Celestial Atlas daily horoscope card"]'));
await axe('bluesky-preview'); await shot('B2-preview');
// Tarot: switch the kind on and set two a day; preview a random card, then post that card.
await page.locator('ion-toggle').filter({ hasText: 'Tarot' }).click();
await page.waitForTimeout(500);
checks.push(settings.kinds.tarot.on === true ? 'ok: tarot switch saves' : 'FAILED: tarot switch did not save');
const auto = page.locator('section[aria-labelledby="bsky-auto"]');
await auto.scrollIntoViewIfNeeded();
await auto.screenshot({ path: `${out}/B4-automatic.png` });
await page.locator('section[aria-labelledby="bsky-manual"] ion-segment-button').filter({ hasText: 'Tarot' }).click();
await page.getByRole('button', { name: 'Preview' }).click();
await expect('tarot preview text', page.getByText('You already have every tool you need.'));
await expect('random card fills in the choice', page.locator('ion-select').filter({ hasText: 'The Magician' }));
await axe('bluesky-tarot'); await shot('B5-tarot-preview');
await page.getByRole('button', { name: 'Post now' }).click();
await page.locator('ion-alert button').filter({ hasText: 'Post' }).last().click();
await page.waitForTimeout(600);
checks.push(posted.at(-1)?.kind === 'tarot' && posted.at(-1)?.subject === 'traditional:major-1' ? 'ok: posts the previewed card' : `FAILED: posted ${JSON.stringify(posted)}`);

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
