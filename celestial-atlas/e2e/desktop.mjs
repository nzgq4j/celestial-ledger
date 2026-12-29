// The desktop dashboard: signed-in members on a wide web browser get a left menu and a three-column Today.
// Supabase is answered by in-memory stubs (no network).
// Usage: VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build
//        npx vite preview --port 4173 & node e2e/desktop.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: Number(process.env.DPR || 1),
  timezoneId: 'Europe/Paris',
  locale: 'en-US',
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
const violations = [];
const checks = [];
const ok = (cond, name) => checks.push(`${cond ? 'ok' : 'FAILED'}: ${name}`);
async function axe(name) {
  await page.waitForTimeout(700);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations)
    violations.push({
      screen: name,
      id: v.id,
      nodes: v.nodes.length,
      sample: v.nodes[0]?.target?.join(' '),
    });
}
const shot = name => page.screenshot({ path: `${out}/${name}.png` });
const layout = () => page.locator('#atlas-shell').getAttribute('data-layout');

const user = {
  id: '9a000000-0000-4000-8000-000000000002',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'member@example.com',
  user_metadata: { full_name: 'Amelia Laurent' },
  app_metadata: { provider: 'email' },
  identities: [],
  created_at: '2026-01-01T00:00:00Z',
};
const journal = [
  {
    id: 'f1000000-0000-4000-8000-000000000001',
    entry_type: 'Horoscope',
    title: 'Leo · Daily horoscope',
    body: 'Saved text',
    record_ids: [],
    evidence: {},
    note: null,
    created_at: '2026-12-18T09:00:00Z',
  },
  {
    id: 'f1000000-0000-4000-8000-000000000002',
    entry_type: 'card_of_day',
    title: 'The Star · Upright',
    body: 'Saved text',
    record_ids: [],
    evidence: {},
    note: null,
    created_at: '2026-12-17T09:00:00Z',
  },
];
await page.route('https://auth.test/**', async route => {
  const req = route.request();
  const url = new URL(req.url());
  const single = (req.headers().accept || '').includes('vnd.pgrst.object');
  const json = (body, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(single && Array.isArray(body) ? body[0] : body),
    });
  if (url.pathname === '/auth/v1/user') return json(user);
  if (url.pathname === '/rest/v1/rpc/atlas_membership') return json({ plan: 'free', status: null });
  if (url.pathname === '/rest/v1/atlas_journal_entries' && req.method() === 'GET') return json(journal);
  if (url.pathname.startsWith('/rest/v1/')) return json(single ? null : []);
  return json({});
});

await page.goto(BASE);
await page.evaluate(u => {
  const b64 = o => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, exp, role: 'authenticated', aud: 'authenticated' })}.sig`;
  localStorage.setItem(
    'CapacitorStorage.sb-auth-auth-token',
    JSON.stringify({
      access_token: token,
      refresh_token: 'r',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: exp,
      user: u,
    }),
  );
  localStorage.setItem('CapacitorStorage.atlas_owner', JSON.stringify(u.id));
  localStorage.setItem(
    'CapacitorStorage.atlas_profile',
    JSON.stringify({
      name: 'Amelia Rose Laurent',
      date: '1991-07-28',
      time: '06:45',
      timeUnknown: false,
      place: {
        id: 3035681,
        name: 'Avignon',
        region: "Provence-Alpes-Côte d'Azur",
        country: 'France',
        lat: 43.9493,
        lon: 4.8055,
        timeZone: 'Europe/Paris',
      },
    }),
  );
}, user);

// 1. Today at 1440px: left menu, no tab bar, three columns around the chart wheel.
await page.goto(`${BASE}today`);
await page.locator('[data-desktop-today]').waitFor({ timeout: 15000 });
ok((await layout()) === 'desktop', 'desktop layout at 1440px');
ok((await page.locator('#atlas-tabbar').count()) === 0, 'no tab bar on desktop');
ok(
  (await page.getByRole('navigation', { name: 'App sections' }).getByRole('button', { name: 'Today' }).getAttribute('aria-current')) === 'page',
  'Today is the current menu item',
);
ok((await page.locator('[data-desktop-today] svg').count()) > 0, 'chart wheel drawn');
ok((await page.getByRole('heading', { name: 'The Sky Right Now' }).count()) === 1, 'sky positions shown');
ok((await page.getByText('Full horoscope').count()) === 1, 'horoscope card shown');
ok((await page.getByText('Leo · Daily horoscope').count()) === 1, 'recent journal entries listed');
await page.waitForTimeout(1200);
await axe('desktop-today');
await shot('D1-today-dark');

// 2. Menu items open the existing screens, with the menu marking where you are.
await page.getByRole('navigation', { name: 'App sections' }).getByRole('button', { name: 'Stars' }).click();
await page.waitForTimeout(600);
ok(page.url().includes('/stars'), 'Stars opens from the menu');
ok((await page.getByRole('button', { name: 'Stars', exact: true }).getAttribute('aria-current')) === 'page', 'Stars marked current');
await axe('desktop-stars');
await shot('D2-stars');
await page.getByRole('navigation', { name: 'App sections' }).getByRole('button', { name: 'Energy Calendar' }).click();
await page.waitForTimeout(800);
ok((await page.locator('[data-desktop-today]').count()) === 0, 'Energy shows the calendar, not the dashboard');
await shot('D3-energy');
await page.getByRole('navigation', { name: 'App sections' }).getByRole('button', { name: 'Today' }).click();
await page.locator('[data-desktop-today]').waitFor();
await page.getByText('Leo · Daily horoscope').click();
await page.waitForTimeout(800);
ok(
  page.url().includes('/profile') && (await page.getByRole('button', { name: 'Journal', exact: true }).getAttribute('aria-current')) === 'page',
  'journal entry opens the Journal',
);
await axe('desktop-journal');
await shot('D4-journal');

// 3. Light theme.
await page.evaluate(() => localStorage.setItem('atlas_theme', 'light'));
await page.evaluate(() => localStorage.setItem('CapacitorStorage.atlas_theme', JSON.stringify('light')));
await page.goto(`${BASE}today`);
await page.locator('[data-desktop-today]').waitFor({ timeout: 15000 });
await page.waitForTimeout(1200);
await axe('desktop-today-light');
await shot('D5-today-light');
await page.evaluate(() => {
  localStorage.setItem('atlas_theme', 'dark');
  localStorage.setItem('CapacitorStorage.atlas_theme', JSON.stringify('dark'));
});

// Every left menu button opens its screen at the top, wherever the last screen was scrolled to.
// The window is short so that every page has something to scroll.
await page.setViewportSize({ width: 1440, height: 560 });
const scroller = page.locator('#atlas-shell > ion-content');
for (const name of ['Stars', 'Numbers', 'Tarot', 'Energy Calendar', 'Today', 'Today']) {
  const from = await scroller.evaluate(el =>
    el.getScrollElement().then(x => {
      x.scrollTop = x.scrollHeight;
      return x.scrollTop;
    }),
  );
  await page.locator('#atlas-shell nav').getByRole('button', { name, exact: true }).click();
  await page.waitForTimeout(500);
  const y = await scroller.evaluate(el => el.getScrollElement().then(x => x.scrollTop));
  ok(from > 50 && y <= 1, `${name} opens at the top (from ${Math.round(from)} to ${Math.round(y)})`);
}

// 4. Narrow windows keep the phone layout.
await page.setViewportSize({ width: 1100, height: 900 });
await page.waitForTimeout(600);
ok((await layout()) === 'phone', 'phone layout below 1200px');
ok((await page.locator('#atlas-tabbar').count()) === 1, 'tab bar back below 1200px');
await page.setViewportSize({ width: 412, height: 892 });
await page.waitForTimeout(600);
ok((await layout()) === 'phone' && (await page.locator('[data-desktop-today]').count()) === 0, 'phone layout at 412px');
await shot('D6-phone');

await browser.close();
console.log(checks.join('\n'));
console.log('page errors:', errors.length ? errors : 'none');
console.log('axe violations:', violations.length ? JSON.stringify(violations, null, 1) : 'none');
if (checks.some(c => c.startsWith('FAILED')) || errors.length || violations.length) process.exit(1);
