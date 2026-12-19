// Personal intentions for a signed-in member, with Supabase answered by in-memory stubs (no network).
// Usage: VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build
//        npx vite preview --port 4173 & node e2e/intentions.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: Number(process.env.DPR || 1), timezoneId: 'Europe/Paris', locale: 'en-US' });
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
  try { await locator.first().waitFor({ timeout: 6000 }); checks.push(`ok: ${name}`); }
  catch { checks.push(`FAILED: ${name}`); }
};

const user = { id: '9a000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'member@example.com', user_metadata: { full_name: 'Amelia Laurent' }, app_metadata: { provider: 'email' }, identities: [], created_at: '2026-01-01T00:00:00Z' };

// In-memory tables, following the migration's rules for what the server sets.
const db = { intentions: [], history: [], links: [], journal: [] };
const requests = [];
const now = () => new Date().toISOString();
const COLS = ['id', 'statement', 'description', 'themes', 'origin', 'duration', 'starts_on', 'ends_on', 'review_on', 'status', 'notify', 'created_at', 'updated_at', 'closed_at'];
const pick = r => Object.fromEntries(COLS.map(k => [k, r[k]]));
const TRANSITIONS = { paused: ['active', 'paused'], resumed: ['paused', 'active'], completed: [null, 'completed'], released: [null, 'released'] };

await page.route('https://auth.test/**', async route => {
  const req = route.request();
  const url = new URL(req.url());
  const single = (req.headers().accept || '').includes('vnd.pgrst.object');
  const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(single && Array.isArray(body) ? body[0] : body) });
  const fail = (message) => route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message, code: 'P0001' }) });
  const idOf = () => (url.searchParams.get('id') || '').replace('eq.', '');
  const path = url.pathname;
  if (path.startsWith('/rest/v1/atlas_intention')) requests.push({ method: req.method(), path, body: req.postData() });
  if (path === '/auth/v1/user') return json(user);
  if (path === '/rest/v1/rpc/atlas_membership') return json({ plan: 'free', status: null });
  if (path === '/rest/v1/atlas_intentions') {
    if (req.method() === 'GET') return json(db.intentions.map(pick));
    if (req.method() === 'POST') {
      const b = req.postDataJSON();
      if (b.status && b.status !== 'active') return fail('INTENTION_STARTS_ACTIVE');
      const row = { ...b, id: randomUUID(), status: 'active', created_at: now(), updated_at: now(), closed_at: null };
      db.intentions.unshift(row);
      db.history.push({ intention_id: row.id, action: 'created', detail: { duration: row.duration, ends_on: row.ends_on }, at: row.created_at });
      return json(pick(row), 201);
    }
    if (req.method() === 'PATCH') {
      const row = db.intentions.find(r => r.id === idOf());
      const b = req.postDataJSON();
      if (row.status === 'completed' || row.status === 'released') return fail('INTENTION_CLOSED');
      const t = TRANSITIONS[b.last_action];
      if (t && ((t[0] && row.status !== t[0]) || b.status !== t[1])) return fail('INTENTION_BAD_TRANSITION');
      const old = { ...row };
      Object.assign(row, b, { updated_at: now() });
      if (row.status === 'completed' || row.status === 'released') row.closed_at = now();
      const detail = {};
      if (old.statement !== row.statement) detail.statement = old.statement;
      if (old.ends_on !== row.ends_on) Object.assign(detail, { ends_on: old.ends_on, new_ends_on: row.ends_on });
      if (old.status !== row.status) detail.status = old.status;
      const notifyOnly = Object.keys(detail).length === 0 && b.last_action === 'edited';
      if (!notifyOnly) db.history.push({ intention_id: row.id, action: b.last_action, detail, at: row.updated_at });
      return json(pick(row));
    }
    if (req.method() === 'DELETE') {
      const id = idOf();
      db.intentions = db.intentions.filter(r => r.id !== id);
      db.history = db.history.filter(h => h.intention_id !== id);
      db.links = db.links.filter(l => l.intention_id !== id);
      return route.fulfill({ status: 204, body: '' });
    }
  }
  if (path === '/rest/v1/atlas_intention_history') return json(db.history);
  if (path === '/rest/v1/atlas_intention_links') {
    if (req.method() === 'GET') return json(db.links);
    if (req.method() === 'POST') {
      const b = req.postDataJSON();
      if (db.links.some(l => l.intention_id === b.intention_id && l.ref_key === b.ref_key)) return fail('duplicate key');
      if (!/^[a-z0-9_:.-]{1,120}$/.test(b.ref_key)) return fail('ref_key check');
      const row = { ...b, id: randomUUID(), created_at: now() };
      db.links.push(row);
      return json(row, 201);
    }
    if (req.method() === 'PATCH') {
      const row = db.links.find(l => l.id === idOf());
      Object.assign(row, { state: req.postDataJSON().state });
      return route.fulfill({ status: 204, body: '' });
    }
    if (req.method() === 'DELETE') { db.links = db.links.filter(l => l.id !== idOf()); return route.fulfill({ status: 204, body: '' }); }
  }
  if (path === '/rest/v1/atlas_journal_entries') {
    if (req.method() === 'GET') return json(db.journal);
    if (req.method() === 'POST') {
      const b = req.postDataJSON();
      const row = { id: randomUUID(), entry_type: b.entry_type, title: b.title, body: b.body, record_ids: b.record_ids, evidence: b.evidence, note: b.note ?? null, created_at: now() };
      db.journal.unshift(row);
      return json(row, 201);
    }
    if (req.method() === 'PATCH') {
      // The migration lets members change only the note.
      const b = req.postDataJSON();
      if (Object.keys(b).some(k => k !== 'note')) return fail('permission denied');
      const row = db.journal.find(j => j.id === idOf());
      if (row) row.note = b.note;
      return route.fulfill({ status: 204, body: '' });
    }
  }
  if (path.startsWith('/rest/v1/')) return json(single ? null : []);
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

// 1. Today with no intentions: no section, only the quiet button on readings.
await page.goto(`${BASE}today`);
await page.getByText('Full horoscope').first().waitFor();
checks.push((await page.getByRole('heading', { name: 'Your Intentions' }).count()) === 0 ? 'ok: no intentions section until one is set' : 'FAILED: empty intentions section shown');
await axe('today-empty'); await shot('I1-today-empty');

// 2. Set one from today's horoscope: the origin and suggested themes come with it.
const horoscopeCard = page.locator('section').filter({ hasText: 'Full horoscope' }).first();
await horoscopeCard.getByRole('button', { name: 'Set an intention' }).click();
const sheet = page.locator('ion-modal.energy-sheet').filter({ hasText: 'Set an Intention' }).last();
await expect('sheet opens with the form', sheet.getByText('Your intention'));
await expect('origin is shown', sheet.getByText(/Set from: Horoscope ·/));
const pressed = await sheet.locator('button[aria-pressed="true"]').count();
checks.push(pressed > 0 ? `ok: ${pressed} suggested themes preselected` : 'FAILED: no suggested themes');
await sheet.getByRole('button', { name: 'Set intention' }).click();
await expect('empty statement is refused', sheet.getByText('Write your intention in up to 200 characters.'));
await sheet.locator('textarea').first().fill('Say plainly what I need');
await sheet.getByRole('button', { name: 'Communication' }).click().catch(() => undefined);
await sheet.locator('textarea').last().fill('Starting with the conversation I have been putting off.');
await axe('sheet-new'); await shot('I2-sheet-new');
await sheet.locator('ion-content').evaluate(el => el.scrollToTop(0)).catch(() => undefined);
await page.waitForTimeout(500); await shot('I2a-sheet-top');
await sheet.getByRole('button', { name: 'Set intention' }).click();
await expect('toast confirms', page.getByText('Intention set'));
await page.waitForTimeout(800);
checks.push(db.intentions.length === 1 ? 'ok: one intention stored' : `FAILED: ${db.intentions.length} intentions stored`);
checks.push(db.intentions[0]?.duration === 'lunar_cycle' && db.intentions[0]?.ends_on ? `ok: lunar cycle ends ${db.intentions[0].ends_on}` : 'FAILED: period end');
checks.push(db.links.some(l => l.kind === 'horoscope' && l.state === 'saved') ? 'ok: origin saved as first connection' : 'FAILED: origin link');
checks.push(db.journal.some(j => j.entry_type === 'reflection') && db.links.some(l => l.kind === 'journal' && l.journal_entry_id) ? 'ok: first reflection in journal and linked' : 'FAILED: first reflection');
checks.push(JSON.stringify(db.intentions[0]?.origin ?? {}).includes('Say plainly') ? 'FAILED: statement copied into origin' : 'ok: origin holds a reference only');

// 3. Today now shows it, with elapsed time and possibly a suggested connection.
const strip = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Your Intentions' }) });
await expect('Today lists the intention', strip.getByRole('button', { name: /^Say plainly what I need/ }));
const order = await page.evaluate(() => {
  const h = [...document.querySelectorAll('h1,h2,h3')].map(e => e.textContent ?? '');
  return { strip: h.findIndex(t => t.includes('Your Intentions')), card: h.findIndex(t => t.includes('Card of the Day')) };
});
checks.push(order.card >= 0 && order.strip > order.card ? 'ok: intentions sit below the readings' : `FAILED: order ${JSON.stringify(order)}`);
await expect('elapsed time shown', page.getByText(/Day 1 of \d+/));
const suggestion = page.getByText(/shares .* with “Say plainly what I need”/);
if (await suggestion.count()) {
  checks.push('ok: a connection is suggested with its reason');
  await strip.getByRole('button', { name: 'Not now' }).click();
  await page.waitForTimeout(600);
  checks.push(db.links.some(l => l.state === 'dismissed') ? 'ok: dismissed suggestion recorded' : 'FAILED: dismiss');
} else checks.push('ok: no shared theme today, so no suggestion');
await strip.scrollIntoViewIfNeeded();
await axe('today-active'); await shot('I3-today-active');

// 3a. The Energy Calendar's day reading lists the intention set today, in the same rows as Today.
// A tall window lets the half-height sheet show the whole reading in one screenshot.
await page.setViewportSize({ width: 412, height: 2600 });
await page.locator('section[aria-label="Energy Calendar"]').getByRole('button', { name: 'Open full reading' }).first().click();
const daySheet = page.locator('ion-modal.energy-sheet.show-modal').last();
const mark = daySheet.locator('[data-intention-mark="start"]');
await expect('day reading lists the intention as a row', mark.filter({ hasText: 'Say plainly what I need' }).filter({ hasText: 'Intention set' }));
await mark.first().scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
await axe('energy-day-intentions'); await shot('I3a-energy-day-intentions');
await page.setViewportSize({ width: 412, height: 892 });
await mark.first().click();
await expect('the row opens the intention', page.locator('ion-modal.energy-sheet').getByText('Timeline'));
await page.keyboard.press('Escape'); await page.waitForTimeout(600);
await page.keyboard.press('Escape'); await page.waitForTimeout(600);

// 3b. On readings: the connected intention stands out, and one quiet button sets or connects.
const chip = horoscopeCard.getByRole('button', { name: 'Connected to: Say plainly what I need' });
await expect('horoscope shows its connected intention', chip);
await horoscopeCard.scrollIntoViewIfNeeded();
await shot('I3b-reading-connected');
const cardOfDay = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Card of the Day' }) }).first();
await cardOfDay.getByRole('button', { name: 'Intention', exact: true }).click();
await page.locator('ion-action-sheet').getByRole('button', { name: 'Set an intention' }).waitFor();
await page.waitForTimeout(700); await shot('I3c-connect-menu');
await page.locator('ion-action-sheet').getByRole('button', { name: 'Connect to “Say plainly what I need”' }).click();
await expect('card of the day connected from the menu', cardOfDay.getByRole('button', { name: 'Connected to: Say plainly what I need' }));
await page.waitForTimeout(500);
checks.push(db.links.some(l => l.kind === 'card_of_day' && l.state === 'saved') ? 'ok: menu connection stored' : 'FAILED: menu connection');
await axe('reading-connected');
await chip.click();
await expect('chip opens the intention', page.locator('ion-modal.energy-sheet').getByText('Timeline'));
await page.keyboard.press('Escape');
await page.waitForTimeout(600);

// 4. Look after it: pause, resume, reflect, continue.
await strip.getByRole('button', { name: /^Say plainly what I need/ }).click();
const detail = page.locator('ion-modal.energy-sheet').filter({ has: page.getByRole('heading', { name: 'Say plainly what I need', level: 2 }) }).last();
await expect('detail sheet opens', detail.getByText('Timeline'));
await expect('one row of actions', detail.getByRole('button', { name: 'More actions' }));
checks.push((await detail.getByRole('button', { name: 'Pause' }).count()) === 0 ? 'ok: less frequent steps in the menu' : 'FAILED: Pause shown in the sheet');
checks.push((await detail.getByRole('button', { name: 'Edit' }).count()) === 0 && (await detail.getByRole('button', { name: 'Continue' }).count()) === 0 ? 'ok: edit and continue in the menu' : 'FAILED: edit or continue shown in the sheet');
await detail.getByRole('button', { name: 'More actions' }).click();
await page.locator('ion-action-sheet').getByRole('button', { name: 'Edit' }).waitFor();
await axe('detail-menu'); await shot('I4a-detail-menu');
await page.locator('ion-action-sheet').getByRole('button', { name: 'Pause' }).click();
await expect('paused', detail.getByText('Paused').first());
await detail.getByRole('button', { name: 'Resume' }).click();
await expect('resumed', detail.getByText('Resumed'));
await detail.getByRole('button', { name: 'Reflect', exact: true }).click();
await detail.locator('textarea').fill('It came easily at work and less so at home.');
await detail.getByRole('button', { name: 'Save reflection' }).click();
await expect('reflection saved', page.getByText('Reflection saved to your journal'));
await page.waitForTimeout(600);
await detail.getByRole('button', { name: 'More actions' }).click();
await page.locator('ion-action-sheet').last().getByRole('button', { name: 'Continue' }).click();
await detail.locator('select').selectOption('personal_month');
await detail.getByRole('button', { name: 'Continue' }).last().click();
await expect('continued in timeline', detail.getByText('Continued'));
const actions = db.history.map(h => h.action).join(',');
checks.push(actions === 'created,paused,resumed,continued' ? `ok: history ${actions}` : `FAILED: history ${actions}`);
await axe('sheet-detail'); await shot('I4-detail');

// 4b. Timeline additions: a short summary, and a pop-up card with the details.
const horoLink = detail.locator('[data-link-kind="horoscope"]');
await expect('timeline addition has a summary', horoLink.locator('[data-link-summary]'));
const summaryText = (await horoLink.locator('[data-link-summary]').first().textContent()) ?? '';
checks.push(summaryText.length > 10 && summaryText.length <= 160 ? 'ok: summary is one short line' : `FAILED: summary "${summaryText}"`);
await horoLink.getByRole('button', { name: 'Details' }).click();
const linkSheet = page.locator('[data-link-detail="horoscope"]');
await expect('horoscope detail card opens', linkSheet);
await expect('detail card shows the reading sections', linkSheet.getByText('Work & money'));
await page.waitForTimeout(700);
await axe('link-detail-horoscope'); await shot('I4b-link-detail-horoscope');
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
await detail.locator('[data-link-kind="card_of_day"]').getByRole('button', { name: 'Details' }).click();
const codSheet = page.locator('[data-link-detail="card_of_day"]');
await expect('card of the day detail shows the card', codSheet.locator('[role="img"]'));
await page.waitForTimeout(700);
await axe('link-detail-card'); await shot('I4c-link-detail-card');
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
await detail.locator('[data-link-kind="journal"]').first().getByRole('button', { name: 'Details' }).click();
await expect('reflection detail shows the entry', page.locator('[data-link-detail="journal"]').getByRole('button', { name: 'Open in journal' }));
await page.keyboard.press('Escape');
await page.waitForTimeout(600);
await page.keyboard.press('Escape');
await page.waitForTimeout(600);

// 5. Journal: reflections carry their own type and can be connected.
await page.goto(`${BASE}profile`);
await expect('journal lists the reflection type', page.getByText(/Reflection ·/));

// 5a. Save to journal becomes Saved to journal, which opens the saved entry.
await page.goto(`${BASE}today`);
const codCard = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Card of the Day' }) }).first();
await codCard.getByRole('button', { name: 'Save to journal' }).click();
const savedButton = codCard.locator('[data-journal-saved]');
await expect('button changes to Saved to journal', savedButton);
await page.waitForTimeout(800);
await codCard.scrollIntoViewIfNeeded(); await shot('I5a-saved-to-journal');
await savedButton.click();
await expect('saved button opens the journal', page.getByRole('button', { name: 'Add a note' }));
await page.waitForTimeout(800);

// 5b. A note on the entry: add, edit, remove.
const entryId = db.journal.find(j => j.entry_type === 'card_of_day')?.id;
const openEntry = page.locator('ion-accordion.accordion-expanded, ion-accordion[class*="expanded"]').first();
await openEntry.getByRole('button', { name: 'Add a note' }).click();
await openEntry.locator('[data-note-editor] textarea').fill('The card reminded me to ask for help early.');
await openEntry.getByRole('button', { name: 'Save note' }).click();
await expect('note shows on the entry', openEntry.locator('[data-note]').getByText('ask for help early'));
await page.waitForTimeout(700);
checks.push(db.journal.find(j => j.id === entryId)?.note === 'The card reminded me to ask for help early.' ? 'ok: note stored on the account' : 'FAILED: note not stored');
await axe('journal-note'); await shot('I5b-journal-note');
await openEntry.getByRole('button', { name: 'Edit note' }).click();
await openEntry.getByRole('button', { name: 'Remove note' }).click();
await expect('note removed', openEntry.getByRole('button', { name: 'Add a note' }));
await page.waitForTimeout(700);
checks.push(db.journal.find(j => j.id === entryId)?.note === null ? 'ok: note removed on the account' : 'FAILED: note not removed');

// 6. More › Intentions: list with the timeline behind each.
await page.goto(`${BASE}profile/intentions`);
await expect('More has the Intentions section', page.getByRole('heading', { name: 'Intentions', exact: true }));
await expect('active group', page.getByText('Active', { exact: true }));
await expect('listed', page.getByRole('heading', { name: 'Say plainly what I need' }));
await axe('more-intentions'); await shot('I5-more');

// 7. Release it: closed, and no further changes offered.
await page.getByRole('heading', { name: 'Say plainly what I need' }).click();
const d2 = page.locator('ion-modal.energy-sheet').filter({ has: page.getByRole('heading', { name: 'Say plainly what I need', level: 2 }) }).last();
await d2.getByRole('button', { name: 'More actions' }).click();
await page.locator('ion-action-sheet').getByRole('button', { name: 'Release' }).click();
await page.locator('ion-alert').getByRole('button', { name: 'Release' }).click();
await page.waitForTimeout(800);
checks.push(db.intentions[0]?.status === 'released' && db.intentions[0]?.closed_at ? 'ok: released and closed' : 'FAILED: release');
checks.push((await d2.getByRole('button', { name: 'More actions' }).count()) === 0 && (await d2.getByRole('button', { name: 'Reflect', exact: true }).count()) === 0 ? 'ok: no actions after release' : 'FAILED: actions still offered');
await expect('delete still offered after release', d2.getByRole('button', { name: 'Delete' }));
await shot('I6-released');
await page.keyboard.press('Escape');
await page.waitForTimeout(500);

// 8. Privacy: nothing private in addresses; sign out removes the device copy.
const leaked = requests.filter(r => /Say(%20|\+| )plainly/.test(r.path));
checks.push(leaked.length === 0 ? 'ok: statement never in a request address' : 'FAILED: statement in an address');
await page.goto(`${BASE}profile`);
await page.getByRole('button', { name: 'Settings', exact: true }).click();
await page.getByRole('button', { name: 'Sign out' }).click();
await page.waitForTimeout(800);
const kept = await page.evaluate(() => localStorage.getItem('CapacitorStorage.atlas_intentions'));
checks.push(kept === null ? 'ok: intentions removed from the device on sign out' : 'FAILED: intentions still stored');

console.log(JSON.stringify({ checks, errors, violations }, null, 2));
await browser.close();
