// The account gate, Sign in and Create account, with Supabase answered by stubs (no network).
// Usage: VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build
//        npx vite preview --port 4173 & node e2e/signin.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 1, locale: 'en-US' });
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
  try { await locator.waitFor({ timeout: 4000 }); checks.push(`ok: ${name}`); }
  catch { checks.push(`FAILED: ${name}`); }
};

// Supabase stub: the next sign-up answers as a new or an existing address.
let signupMode = 'new';
let authorizeUrl = '';
await page.route('https://auth.test/**', route => {
  const url = route.request().url();
  if (url.includes('/auth/v1/authorize')) {
    authorizeUrl = url;
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<p>Google stub</p>' });
  }
  if (url.includes('/auth/v1/signup')) {
    const identities = signupMode === 'new' ? [{ id: 'i1', provider: 'email' }] : [];
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'u1', aud: 'authenticated', role: '', email: 'x@example.com', identities, created_at: new Date().toISOString(), app_metadata: {}, user_metadata: {} }) });
  }
  return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
});

// Data left in the browser without an account must not open: the app wipes it and shows Sign in.
await page.goto(BASE);
await page.evaluate(() => {
  localStorage.setItem('CapacitorStorage.atlas_profile', JSON.stringify({
    name: 'Amelia Rose Laurent', date: '1991-07-28', time: '06:45', timeKnown: true,
    place: { name: 'Avignon', admin: 'Provence-Alpes-Côte d’Azur', country: 'France', lat: 43.9493, lon: 4.8055, tz: 'Europe/Paris', geonameId: 3035681 },
  }));
  localStorage.setItem('CapacitorStorage.atlas_journal', JSON.stringify([{ id: 'j1', date: '2026-12-01', text: 'A private note' }]));
});
await page.goto(`${BASE}today`);
const modal = page.locator('.ion-page').filter({ has: page.getByText(/Sign in or create an account to open your chart/) }).last();
await expect('signed out: the sign-in page opens instead of Today', modal.getByText('New to Celestial Atlas?'));
checks.push((await page.locator('ion-tab-bar').count()) === 0 ? 'ok: no app tabs while signed out' : 'FAILED: app tabs shown while signed out');
checks.push((await page.getByText(/Amelia/).count()) === 0 ? 'ok: stored name not shown' : 'FAILED: stored name shown');
const left = await page.evaluate(() => ['atlas_profile', 'atlas_journal'].filter(k => localStorage.getItem(`CapacitorStorage.${k}`) !== null));
checks.push(left.length === 0 ? 'ok: browser data without an account was deleted' : `FAILED: still stored: ${left.join(', ')}`);
checks.push((await page.locator('ion-modal[is-open="true"]').count()) === 0 ? 'ok: no sign-in window over the page' : 'FAILED: sign-in window open');
await expect('Create account is available before typing anything', modal.getByRole('button', { name: 'Create account' }));
await expect('Google button on Sign in', modal.getByRole('button', { name: 'Continue with Google' }));
await axe('signin'); await shot('S1-signin');

await modal.getByRole('button', { name: 'Create account' }).click();
await expect('create account screen', modal.locator('ion-input').filter({ hasText: 'Confirm password' }));
await expect('Google button on Create account', modal.getByRole('button', { name: 'Continue with Google' }));
await axe('create'); await shot('S2-create');

await modal.locator('ion-input').filter({ hasText: 'Email' }).locator('input').fill('new@example.com');
await modal.locator('ion-input').filter({ hasText: /^Password/ }).locator('input').fill('stars-1234');
await modal.locator('ion-input').filter({ hasText: 'Confirm password' }).locator('input').fill('stars-9999');
await modal.getByRole('button', { name: 'Create account' }).click();
await expect('mismatched passwords are caught', modal.getByText('The passwords do not match.'));

await modal.locator('ion-input').filter({ hasText: 'Confirm password' }).locator('input').fill('stars-1234');
await modal.getByRole('button', { name: 'Create account' }).click();
await expect('new address: confirmation link message', modal.getByText(/We sent a confirmation link to new@example\.com/));
await shot('S3-created');

signupMode = 'existing';
await modal.locator('ion-input').filter({ hasText: 'Email' }).locator('input').fill('taken@example.com');
await modal.locator('ion-input').filter({ hasText: /^Password/ }).locator('input').fill('stars-1234');
await modal.locator('ion-input').filter({ hasText: 'Confirm password' }).locator('input').fill('stars-1234');
await modal.getByRole('button', { name: 'Create account' }).click();
await expect('existing address: back on Sign in with a clear message', modal.getByText(/An account already exists for taken@example\.com/));
await expect('email kept on Sign in', modal.locator('ion-input input[type="email"]'));
await axe('signin-exists'); await shot('S4-exists');

// Continue with Google leaves for Supabase's Google authorize address, returning to /auth/callback.
await modal.getByRole('button', { name: 'Continue with Google' }).click();
await page.waitForURL(/auth\.test\/auth\/v1\/authorize/, { timeout: 5000 }).catch(() => undefined);
const a = authorizeUrl ? new URL(authorizeUrl) : null;
checks.push(a && a.searchParams.get('provider') === 'google' && a.searchParams.get('redirect_to') === 'http://localhost:4173/auth/callback'
  && a.searchParams.get('code_challenge_method')?.toLowerCase() === 's256'
  ? 'ok: Google goes to authorize with PKCE and returns to /auth/callback' : `FAILED: Google authorize request (${authorizeUrl || 'none'})`);

// The legal pages stay readable without an account.
await page.goto(`${BASE}privacy`);
await page.waitForTimeout(1500);
checks.push((await page.getByText(/Sign in or create an account to open your chart/).count()) === 0 ? 'ok: privacy page readable signed out' : 'FAILED: privacy page gated');

console.log(JSON.stringify({ checks, errors, violations }, null, 2));
await browser.close();
