// BlueDeck (/deck) for a signed-in administrator, with Supabase and /api/admin/deck answered by stubs.
// Usage: VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test npm run build
//        npx vite preview --port 4173 & node e2e/deck.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const PNG = 'public/icon-512.png';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'en-US' });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
const violations = [];
const checks = [];
async function axe(name) {
  await page.waitForTimeout(500);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations) violations.push({ screen: name, id: v.id, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') });
}
const shot = name => page.screenshot({ path: `${out}/${name}.png` });
const expect = async (name, locator) => {
  try { await locator.first().waitFor({ timeout: 5000 }); checks.push(`ok: ${name}`); }
  catch { checks.push(`FAILED: ${name}`); }
};
const check = (name, ok, detail = '') => checks.push(ok ? `ok: ${name}` : `FAILED: ${name} ${detail}`);
const user = { id: '9a000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'admin@example.com', user_metadata: {}, app_metadata: { provider: 'email' }, identities: [], created_at: '2026-01-01T00:00:00Z' };

// --- Stub server state ---
const A1 = '11111111-1111-4111-8111-111111111111';
const A2 = '22222222-2222-4222-8222-222222222222';
const accounts = [
  { id: A1, did: 'did:plc:atlas', handle: 'celestialatlas.app', display_name: 'Celestial Atlas', avatar: 'https://cdn.bsky.app/img/avatar/a.jpg', service: 'https://bsky.social', status: 'active', last_error: null },
  { id: A2, did: 'did:plc:second', handle: 'second.bsky.social', display_name: 'Second', avatar: null, service: 'https://bsky.social', status: 'active', last_error: null },
];
const filters = { include: [], exclude: [], author: '', tag: '', domain: '', lang: '', since: '', media: false, hideReplies: false, hideReposts: false, minLikes: 0 };
const col = (id, type, account, extra = {}) => ({ id, type, account, title: '', query: '', feed: '', actor: '', reasons: [], width: 'medium', paused: false, filters, ...extra });
let deck = { id: '33333333-3333-4333-8333-333333333333', name: 'Main', position: 0, columns: [col('cfollow', 'following', A1), col('cnotes', 'notifications', A1), col('cout', 'outbox', null)] };
let admin = true;
const calls = [];
const CID = 'bafyreiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const actor = (h, n) => ({ did: `did:plc:${h.split('.')[0]}`, handle: h, displayName: n, avatar: `https://cdn.bsky.app/img/avatar/${h}.jpg` });
const iso = min => new Date(Date.now() - min * 60_000).toISOString();
const mkPost = (rkey, author, text, min, o = {}) => ({
  uri: `at://${author.did}/app.bsky.feed.post/${rkey}`, cid: CID, url: `https://bsky.app/profile/${author.handle}/post/${rkey}`, author, text,
  segments: [{ text }], createdAt: iso(min), langs: ['en'], counts: { replies: 2, reposts: 1, likes: 4, quotes: 0 }, viewer: { like: null, repost: null },
  embed: null, warn: [], replyRefs: { root: { uri: `at://${author.did}/app.bsky.feed.post/${rkey}`, cid: CID }, parent: { uri: `at://${author.did}/app.bsky.feed.post/${rkey}`, cid: CID } }, isReply: false, ...o,
});
const luna = actor('luna.bsky.social', 'Luna Vega');
const orion = actor('orion.test', 'Orion');
let timeline = [
  mkPost('3a1', luna, 'The Moon enters Pisces tonight. Time for quiet reflection.', 5, {
    segments: [{ text: 'The Moon enters Pisces tonight. Time for quiet reflection. ' }, { text: '#astrology', tag: 'astrology' }],
    embed: { images: [{ thumb: 'https://cdn.bsky.app/img/feed_thumbnail/1.jpg', full: 'https://cdn.bsky.app/img/feed_fullsize/1.jpg', alt: 'A crescent moon over the sea' }] },
  }),
  mkPost('3a2', orion, 'Drew the Star card this morning. Hope feels close.', 30, { embed: { external: { uri: 'https://celestialatlas.app/tarot', title: 'Celestial Atlas tarot', description: 'Draw your own.', thumb: null } } }),
  mkPost('3a3', luna, 'A post behind a warning.', 60, { warn: ['graphic-media'] }),
  ...Array.from({ length: 12 }, (_, i) => mkPost(`3b${i}`, orion, `Older post number ${i + 1} about the sky.`, 90 + i * 10)),
].map(p => ({ key: p.uri, post: p, at: p.createdAt }));
const notes = [
  { key: 'n1|reply', reason: 'reply', author: luna, at: iso(3), isRead: false, post: mkPost('3r1', luna, 'Lovely reading today!', 3, { isReply: true }), subjectUri: null },
  { key: 'n2|like', reason: 'like', author: orion, at: iso(8), isRead: true, post: mkPost('3own', actor('celestialatlas.app', 'Celestial Atlas'), 'Daily horoscope for Aries', 40), subjectUri: 'at://did:plc:celestialatlas/app.bsky.feed.post/3own' },
  { key: 'n3|follow', reason: 'follow', author: orion, at: iso(20), isRead: true, post: null, subjectUri: null },
];
let outbox = [
  { id: '44444444-4444-4444-8444-444444444441', account_id: A1, status: 'needs_attention', text: 'A post whose sending did not finish.', langs: ['en'], images: [], reply: null, quote: null, link_card: null, scheduled_at: null, time_zone: null, post_uri: null, post_url: null, published_at: null, error: 'sending_unfinished', created_at: iso(100), updated_at: iso(50) },
  { id: '44444444-4444-4444-8444-444444444442', account_id: A1, status: 'published', text: 'Published from the deck.', langs: ['en'], images: [], reply: null, quote: null, link_card: null, scheduled_at: null, time_zone: null, post_uri: 'at://did:plc:atlas/app.bsky.feed.post/3p', post_url: 'https://bsky.app/profile/celestialatlas.app/post/3p', published_at: iso(70), error: null, created_at: iso(70), updated_at: iso(70) },
];
let newOnTop = null;

await page.route('**/api/admin/deck', async route => {
  const b = route.request().postDataJSON();
  calls.push(b);
  const json = (body, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(body) });
  if (!admin) return json({ code: 'FORBIDDEN', error: 'Administrators only.' }, 403);
  switch (b.action) {
    case 'bootstrap': return json({ accounts, decks: [deck], writesPaused: false, dispatchPaused: false, postingDid: 'did:plc:atlas' });
    case 'saveDeck': deck = { ...deck, name: b.name, columns: b.columns }; return json({ id: deck.id, updated_at: new Date().toISOString() });
    case 'read': {
      const c = b.column;
      if (c.type === 'notifications') return json({ items: notes, cursor: null });
      if (c.type === 'search') return json({ items: timeline.slice(0, 2), cursor: null });
      if (c.type === 'profile') return json({ items: timeline.slice(1, 3), cursor: null });
      const items = newOnTop ? [newOnTop, ...timeline] : timeline;
      return json({ items: b.cursor ? [] : items, cursor: 'next' });
    }
    case 'thread': return json({ parents: [], post: timeline[0].post, replies: [{ post: mkPost('3t1', orion, 'Beautiful.', 2, { isReply: true }), depth: 1 }] });
    case 'profile': return json({ ...luna, description: 'Astrologer and stargazer.', banner: null, followers: 1200, follows: 300, posts: 870, viewer: { following: null, followedBy: true, muted: false, blocking: null, blockedBy: false } });
    case 'typeahead': return json({ actors: [luna] });
    case 'card': return json({ uri: b.url, title: 'Celestial Atlas', description: 'Your chart, your numbers, the cards.', image: null });
    case 'act': return json({ record: b.kind.startsWith('un') ? null : `at://did:plc:atlas/app.bsky.feed.${b.kind}/3x` });
    case 'send': return json({ id: 'p-new', url: 'https://bsky.app/profile/celestialatlas.app/post/3new' });
    case 'schedule': {
      const post = { id: '44444444-4444-4444-8444-444444444449', account_id: b.account, status: 'scheduled', text: b.text, langs: b.langs, images: b.images, reply: b.reply, quote: b.quote, link_card: b.linkCard, scheduled_at: b.scheduledAt, time_zone: b.timeZone, post_uri: null, post_url: null, published_at: null, error: null, created_at: iso(0), updated_at: iso(0) };
      outbox = [post, ...outbox];
      return json({ post });
    }
    case 'outbox': return json({ posts: outbox, imageUrls: {} });
    default: return json({ ok: true });
  }
});
await page.route('https://cdn.bsky.app/**', route => route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(PNG) }));
await page.route('https://auth.test/**', async route => {
  const url = new URL(route.request().url());
  const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  if (url.pathname === '/auth/v1/user') return json(user);
  return json({});
});

await page.goto(`${BASE}deck.html`);
await page.evaluate(u => {
  const b64 = o => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: u.id, exp, role: 'authenticated', aud: 'authenticated' })}.sig`;
  localStorage.setItem('CapacitorStorage.sb-auth-auth-token', JSON.stringify({ access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp, user: u }));
}, user);
await page.goto(`${BASE}deck.html`);

// Deck, columns and posts.
await expect('rail with Compose', page.getByRole('button', { name: /Compose/ }));
await expect('Following column', page.getByRole('region', { name: 'Following column' }));
await expect('Notifications column', page.getByRole('region', { name: 'Notifications column' }));
await expect('Outbox column', page.getByRole('region', { name: /Outbox/ }));
await expect('post text', page.getByText('The Moon enters Pisces tonight.'));
await expect('image with its alt text', page.locator('img[alt="A crescent moon over the sea"]'));
await expect('acting account shown beside actions', page.getByRole('region', { name: 'Following column' }).locator('.bd-actions .bd-as').filter({ hasText: '@celestialatlas.app' }));
await expect('warning cover', page.getByText('Content warning: graphic-media'));
await expect('reply notification', page.getByText('Lovely reading today!'));
await expect('follow notification', page.getByText('followed you'));
await expect('Outbox needs attention, not resent on its own', page.getByText('Sending did not finish. Check the account on Bluesky before sending it again.'));
await expect('Outbox Send again', page.getByRole('button', { name: 'Send again…' }));
await expect('unread count', page.getByRole('region', { name: 'Following column' }).locator('.bd-unread'));
await axe('deck'); await shot('D1-deck');

// Like and repost as the column's account.
const following = page.getByRole('region', { name: 'Following column' });
await following.getByRole('button', { name: 'Like 4', pressed: false }).first().click();
await page.waitForTimeout(300);
const like = calls.find(c => c.action === 'act' && c.kind === 'like');
check('like is made as the column account', like?.account === A1 && like?.uri?.endsWith('/3a1'), JSON.stringify(like));
await expect('like shows as on', following.getByRole('button', { name: 'Like 5', pressed: true }));
await following.getByRole('button', { name: 'Like 5', pressed: true }).first().click();
await page.waitForTimeout(300);
check('undo like deletes the like record', calls.some(c => c.kind === 'unlike' && c.record?.includes('app.bsky.feed.like')));

// Thread panel: Escape closes and returns focus.
const threadBtn = following.getByRole('button', { name: 'Thread', exact: true }).first();
await threadBtn.click();
await expect('thread panel', page.getByRole('complementary', { name: 'Thread' }));
await expect('thread reply', page.getByText('Beautiful.'));
await axe('thread'); await shot('D2-thread');
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
check('Escape closes the panel', (await page.getByRole('complementary', { name: 'Thread' }).count()) === 0);
check('focus returns to the post', await threadBtn.evaluate(el => el === document.activeElement));

// Profile panel.
await following.getByRole('button', { name: /Luna Vega/ }).first().click();
await expect('profile panel', page.getByRole('complementary', { name: 'Profile' }));
await expect('profile follows you', page.getByText('Follows you'));
await page.getByRole('complementary', { name: 'Profile' }).getByRole('button', { name: 'Follow', exact: true }).click();
await page.waitForTimeout(300);
check('follow as the column account', calls.some(c => c.kind === 'follow' && c.account === A1 && c.did === 'did:plc:luna'));
await axe('profile');
await page.getByRole('button', { name: 'Close panel (Escape)' }).click();

// Show new: while reading further down, new posts wait behind a button.
await following.locator('.bd-col-list').evaluate(el => { el.scrollTop = 600; });
newOnTop = { key: 'at://did:plc:luna/app.bsky.feed.post/3new', post: mkPost('3new', luna, 'Fresh post from Luna.', 0), at: iso(0) };
await following.getByRole('button', { name: 'Refresh Following' }).click();
await expect('Show 1 new', following.getByRole('button', { name: 'Show 1 new' }));
check('new post held back while reading', (await page.getByText('Fresh post from Luna.').count()) === 0);
await following.getByRole('button', { name: 'Show 1 new' }).click();
await expect('new post shown after Show new', page.getByText('Fresh post from Luna.'));

// Deleting the account's own post removes it at once, and a refresh does not bring it back even
// while Bluesky still returns it for a moment.
const me = { did: 'did:plc:atlas', handle: 'celestialatlas.app', displayName: 'Celestial Atlas', avatar: null };
const freshItem = newOnTop;
const ownItem = { key: 'at://did:plc:atlas/app.bsky.feed.post/3mine', post: mkPost('3mine', me, 'A post to delete from the deck.', 0), at: new Date().toISOString() };
newOnTop = ownItem;
timeline = [freshItem, ...timeline];
await following.locator('.bd-col-list').evaluate(el => { el.scrollTop = 0; });
await following.getByRole('button', { name: 'Refresh Following' }).click();
const ownCard = following.getByRole('article').filter({ hasText: 'A post to delete from the deck.' });
await expect('own post shown', ownCard);
await ownCard.getByRole('button', { name: 'More actions' }).click();
page.once('dialog', d => void d.accept());
await ownCard.getByRole('menuitem', { name: 'Delete post…' }).click();
await expect('deleted notice', page.getByText('Post deleted.'));
check('delete sent for the post', calls.some(c => c.action === 'act' && c.kind === 'delete' && c.uri === ownItem.post.uri));
check('deleted post gone from the column', (await following.getByText('A post to delete from the deck.').count()) === 0);
await following.getByRole('button', { name: 'Refresh Following' }).click();
await page.waitForTimeout(600);
check('deleted post stays gone after a refresh', (await following.getByText('A post to delete from the deck.').count()) === 0);
// A post deleted elsewhere (no longer in Bluesky's page) leaves on the next refresh.
timeline = timeline.filter(i => !i.post.text.startsWith('Drew the Star'));
newOnTop = null;
// (Luna's fresh post stays in Bluesky's page, so it stays in the column.)
await following.getByRole('button', { name: 'Refresh Following' }).click();
await page.waitForTimeout(600);
check('post deleted elsewhere leaves on refresh', (await following.getByText('Drew the Star card this morning.', { exact: false }).count()) === 0);
check('other posts stay', (await following.getByText('The Moon enters Pisces tonight.', { exact: false }).count()) === 1
  && (await following.getByText('Fresh post from Luna.').count()) === 1);

// Filters on loaded posts: zero results are told apart from posts filtered out.
await following.getByRole('button', { name: 'Following settings' }).click();
await following.getByLabel(/Must include/).fill('nothing-matches-this');
await following.getByLabel(/Must include/).blur();
await expect('filtered-out message', following.getByText(/loaded posts are hidden by this column's filters/));
await expect('filters labelled loaded posts only', following.getByText('Loaded posts only'));
await axe('column-settings'); await shot('D3-filters');
await following.getByLabel(/Must include/).fill('');
await following.getByLabel(/Must include/).blur();
await following.getByRole('button', { name: 'Following settings' }).click();

// Composer: mention suggestions, counter, Post now as the chosen account.
await page.getByRole('button', { name: /Compose/ }).click();
await expect('composer', page.getByRole('dialog', { name: 'New post' }));
const text = page.getByLabel('Post text');
await text.pressSequentially('Hello @lu');
await expect('mention suggestion', page.getByRole('option').filter({ hasText: 'luna.bsky.social' }));
await page.keyboard.press('Enter');
await text.pressSequentially('see https://celestialatlas.app/m/today');
await expect('link card preview', page.getByText('Your chart, your numbers, the cards.'));
await expect('live counter', page.getByText(/^\d+ \/ 300$/));
await axe('composer'); await shot('D4-composer');
await page.getByRole('dialog', { name: 'New post' }).getByLabel('From').selectOption(A2);
await page.getByRole('button', { name: 'Post now' }).click();
await page.waitForTimeout(400);
const sent = calls.find(c => c.action === 'send');
check('post sent as the chosen account with the mention and card', sent?.account === A2 && sent?.text.startsWith('Hello @luna.bsky.social see') && sent?.linkCard?.title === 'Celestial Atlas', JSON.stringify(sent));
await expect('posted notice', page.getByText('Posted as @second.bsky.social.'));

// Reply defaults to the column's account.
await following.getByRole('button', { name: /^Reply \d*$/ }).first().click();
await expect('reply composer', page.getByRole('dialog', { name: 'Reply' }));
check('reply defaults to the column account', (await page.getByRole('dialog', { name: 'Reply' }).getByLabel('From').inputValue()) === A1);
await page.getByLabel('Post text').fill('Thank you!');
await page.getByRole('dialog', { name: 'Reply' }).getByRole('button', { name: 'Reply' }).click();
await page.waitForTimeout(400);
const reply = calls.filter(c => c.action === 'send').at(-1);
check('reply carries root and parent', reply?.reply?.parent?.uri?.endsWith('/3new') && reply?.account === A1, JSON.stringify(reply?.reply));

// Schedule in a named time zone; stored in UTC.
await page.getByRole('button', { name: /Compose/ }).click();
await page.getByLabel('Post text').fill('Scheduled hello');
await page.getByLabel('Schedule').check();
await page.getByLabel('Date').fill('2030-06-01');
await page.getByLabel('Time', { exact: true }).fill('09:30');
await page.getByLabel('Time zone').selectOption('America/New_York');
await expect('UTC shown', page.getByText(/Sat 1 Jun 2030, 13:30 UTC/));
await axe('schedule');
await page.getByRole('dialog', { name: 'New post' }).getByRole('button', { name: 'Schedule', exact: true }).click();
await page.waitForTimeout(400);
const sch = calls.find(c => c.action === 'schedule');
check('scheduled in UTC with the time zone', sch?.scheduledAt?.startsWith('2030-06-01T13:30:00') && sch?.timeZone === 'America/New_York', JSON.stringify(sch));
await expect('Outbox lists the scheduled post', page.getByText(/Jun 1, 2030, 9:30 AM \(America\/New_York\) · 13:30 UTC/));
await axe('outbox'); await shot('D5-outbox');

// Add a search column, then remove it and undo.
await page.getByRole('button', { name: '＋ Add column' }).first().click();
await expect('add column dialog', page.getByRole('dialog', { name: 'Add column' }));
await axe('add-column');
await page.getByLabel(/Search/).first().check();
await page.getByRole('textbox', { name: 'Search' }).fill('#tarot');
await page.getByRole('dialog', { name: 'Add column' }).getByRole('button', { name: 'Add column' }).click();
await expect('search column', page.getByRole('region', { name: 'Search: #tarot column' }));
await page.waitForTimeout(1000);
check('deck saved with the new column', deck.columns.some(c => c.type === 'search' && c.query === '#tarot'));
const search = page.getByRole('region', { name: 'Search: #tarot column' });
await search.getByRole('button', { name: 'Search: #tarot settings' }).click();
await search.getByRole('button', { name: 'Remove column' }).click();
await expect('removed with Undo', page.getByRole('button', { name: 'Undo' }));
await page.getByRole('button', { name: 'Undo' }).click();
await expect('Undo brings it back', page.getByRole('region', { name: 'Search: #tarot column' }));

// A profile column: a column name typed as the handle is refused with a clear message; the
// name goes in Name and the handle is checked with Bluesky before the column is added.
await page.getByRole('button', { name: '＋ Add column' }).first().click();
const addDlg = page.getByRole('dialog', { name: 'Add column' });
await addDlg.getByRole('radio', { name: /^Profile/ }).check();
await addDlg.getByRole('textbox', { name: /^Handle/ }).fill('C-A Profile');
await addDlg.getByRole('button', { name: 'Add column' }).click();
await expect('name typed as a handle is refused', addDlg.getByRole('alert').filter({ hasText: 'is not a Bluesky handle' }));
check('no profile check sent for a non-handle', !calls.some(c => c.action === 'profile' && c.actor === 'C-A Profile'));
await addDlg.getByRole('textbox', { name: /^Handle/ }).fill('@Luna.bsky.social');
await addDlg.getByRole('textbox', { name: /^Name/ }).fill('C-A Profile');
await axe('add-profile-column');
await addDlg.getByRole('button', { name: 'Add column' }).click();
const prof = page.getByRole('region', { name: 'C-A Profile column' });
await expect('profile column with its own name', prof);
await page.waitForTimeout(1000);
check('profile column saved with a handle and a name', deck.columns.some(c => c.type === 'profile' && c.actor === 'luna.bsky.social' && c.title === 'C-A Profile'), JSON.stringify(deck.columns.filter(c => c.type === 'profile')));
// Its handle can be changed in the column's settings, with the same check.
await prof.getByRole('button', { name: 'C-A Profile settings' }).click();
await prof.getByRole('textbox', { name: /^Handle/ }).fill('celestial');
await prof.getByRole('button', { name: 'Save handle' }).click();
await expect('settings refuse a non-handle', prof.getByRole('alert').filter({ hasText: 'is not a Bluesky handle' }));
await prof.getByRole('textbox', { name: /^Handle/ }).fill('');
await prof.getByRole('button', { name: 'Save handle' }).click();
await page.waitForTimeout(1000);
check('empty handle reads the account itself', deck.columns.some(c => c.type === 'profile' && c.actor === '' && c.title === 'C-A Profile'));
await axe('profile-column-settings'); await shot('D5b-profile-column');
await prof.getByRole('button', { name: 'C-A Profile settings' }).click();

// Accounts and settings.
await page.getByRole('button', { name: 'Manage accounts' }).click();
await expect('accounts dialog', page.getByRole('dialog', { name: 'Accounts' }));
await expect('posting account marked', page.getByText('Automatic posts'));
await axe('accounts'); await shot('D6-accounts');
await page.keyboard.press('Escape');
await page.getByRole('button', { name: 'Settings', exact: true }).click();
await expect('settings dialog', page.getByRole('dialog', { name: 'Deck settings' }));
await axe('settings');
await page.keyboard.press('Escape');

// Members are refused.
admin = false;
await page.goto(`${BASE}deck.html`);
await expect('members see administrators only', page.getByText('BlueDeck is for Celestial Atlas administrators only.'));
await axe('forbidden');

console.log(checks.join('\n'));
console.log(violations.length ? `axe: ${JSON.stringify(violations)}` : 'axe: no violations');
console.log(errors.length ? `page errors: ${errors.join(' | ')}` : 'page errors: none');
await browser.close();
if (checks.some(c => c.startsWith('FAILED')) || violations.length || errors.length) process.exit(1);
