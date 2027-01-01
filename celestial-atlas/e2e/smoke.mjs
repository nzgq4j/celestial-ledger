// Drives the built app in Chromium: onboarding, every screen, the paywall, axe checks and screenshots.
// Usage: npm run build && npx vite preview --port 4173 & node e2e/smoke.mjs [outDir]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); // the preinstalled Playwright resolves through require()
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const out = process.argv[2] || 'e2e/out';
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
async function pick(page, label, value) {
  await page.locator('.picker-field').filter({ hasText: label }).click();
  const sheet = page.locator('ion-modal.picker-sheet').last();
  const dt = sheet.locator('ion-datetime');
  await dt.waitFor();
  await page.waitForTimeout(400);
  await dt.evaluate((el, v) => { el.value = v; }, value);
  await sheet.getByRole('button', { name: 'Done' }).click();
  await page.waitForTimeout(500);
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'en-US' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

const violations = [];
async function axe(name) {
  await page.waitForTimeout(900); // let fade-in animations finish so contrast is measured at full opacity
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  for (const v of r.violations) violations.push({ screen: name, id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, sample: v.nodes[0]?.target?.join(' '), data: v.nodes[0]?.any?.[0]?.data });
}
const shot = name => page.screenshot({ path: `${out}/${name}.png`, fullPage: true });

await page.goto(BASE);
await page.getByText('Build my atlas').waitFor({ timeout: 8000 });
await axe('welcome'); await shot('01-welcome');
await page.getByText('Build my atlas').click();
await page.locator('ion-input').filter({ hasText: 'Full birth name' }).locator('input').fill('Amelia Rose Laurent');
await axe('onboarding-name');
await page.getByRole('button', { name: 'Continue' }).click();
await pick(page, 'Date of birth', '1991-07-28');
await pick(page, 'Time of birth', '2000-01-01T06:45:00');
await axe('onboarding-date'); await shot('02-date');
await page.getByRole('button', { name: 'Continue' }).click();
await page.locator('ion-searchbar input').fill('Avignon');
await page.locator('ion-item[button]').filter({ hasText: 'Avignon' }).first().click();
await page.getByText(/Time zone Europe\/Paris/).waitFor();
await axe('onboarding-place'); await shot('03-place');
await page.getByRole('button', { name: 'Create my atlas' }).click();
// Onboarding ends on the Stars horoscope for the new chart's sun sign; then open Today.
await page.waitForURL(/\/stars\/horoscope$/);
// Badges: opening the app with a chart earns First Light, announced in a toast.
await page.getByText(/Badge earned: .*First Light/).waitFor({ timeout: 5000 });
await axe('first-horoscope'); await shot('03b-first-horoscope');
await page.locator('ion-tab-button[tab="home"]').click();
await page.getByText('Good morning, Amelia.').or(page.getByText(/Good (afternoon|evening), Amelia\./)).waitFor();
// Your Moon: the first night opens First Light, whose passage is shown once in a sheet over Today.
const phaseSheet = page.locator('ion-modal.energy-sheet').filter({ hasText: 'First Light' });
await phaseSheet.getByText(/thin edge of light returns/).waitFor({ timeout: 5000 });
await axe('moon-phase-sheet'); await shot('04a-moon-phase');
await phaseSheet.getByRole('button', { name: 'Close' }).click();
await phaseSheet.waitFor({ state: 'hidden' });
// Today: the Your Moon section sits just above Your intentions, with the phase (the level) in its card.
const moonSection = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Your Moon', exact: true }) });
await moonSection.locator('[data-moon-today="1"][data-stage="firstLight"]').getByText('First Light', { exact: true }).waitFor();
await moonSection.getByText('Night 1 of 28', { exact: true }).waitFor();
const order = await page.evaluate(() =>
  [...document.querySelectorAll('.ion-page:not(.ion-page-hidden) section h2')].map(h => h.textContent));
const moonAt = order.indexOf('Your Moon');
// No intention exists yet here, so the next section is the Atlas Report; with one, it is Your Intentions.
if (moonAt < 0 || moonAt < order.indexOf('Card of the Day') || !/^(Your Intentions|The Atlas Report)/.test(order[moonAt + 1] ?? ''))
  throw new Error(`Your Moon is not just above Your Intentions on Today: ${order.join(' | ')}`);
console.log('today sections', order.join(' | '));
// Every navigation button opens its screen at the top, wherever the last screen was scrolled to.
const scroller = page.locator('#atlas-shell > ion-content');
const scrollTo = async where => {
  await scroller.evaluate((el, w) => el.getScrollElement().then(x => { x.scrollTop = w === 'bottom' ? x.scrollHeight : 0; }), where);
  await page.waitForTimeout(100);
  return scroller.evaluate(el => el.getScrollElement().then(x => x.scrollTop));
};
const startsAtTop = async (name, open) => {
  if (await scrollTo('bottom') < 100) throw new Error(`Nothing to scroll before opening ${name}`);
  await open();
  await page.waitForTimeout(500);
  const y = await scroller.evaluate(el => el.getScrollElement().then(x => x.scrollTop));
  if (y > 1) throw new Error(`${name} opened scrolled down by ${Math.round(y)} pixels`);
};
const tapTab = id => () => page.locator(`ion-tab-button[tab="${id}"]`).click();
for (const id of ['stars', 'numbers', 'tarot', 'home']) await startsAtTop(id, tapTab(id));
await startsAtTop('home again, tapped while open', tapTab('home'));
await tapTab('stars')();
await page.waitForTimeout(300);
await startsAtTop('Today, through Back', () => page.goBack());
await startsAtTop('profile', tapTab('profile'));
await tapTab('home')();
await page.waitForTimeout(300);
await moonSection.scrollIntoViewIfNeeded(); await shot('04b-today-moon');
await axe('today'); await shot('04-today');

// The tab bar marks the current screen: after onboarding, after an in-app link, and after Back.
const expectTab = async id => {
  await page.waitForTimeout(300);
  const on = await page.evaluate(() => [...document.querySelectorAll('ion-tab-button.tab-selected')].map(b => b.getAttribute('tab')));
  if (on.length !== 1 || on[0] !== id) throw new Error(`tab bar shows ${JSON.stringify(on)}, expected ${id}`);
};
await expectTab('home');
await page.getByText('Full horoscope').click();
await expectTab('stars');
await page.goBack();
await expectTab('home');

const seg = name => page.locator('ion-segment-button').filter({ hasText: name }).first();
// Settings opens from the gear at the top right of More.
const gear = () => page.getByRole('button', { name: 'Settings', exact: true });
const tab = name => page.locator('ion-tab-bar').getByRole('tab', { name });
// Stars sections are chosen from the "Section" selector (an action sheet).
const section = async name => {
  await page.locator('ion-select:visible').filter({ hasText: 'Section' }).first().click();
  await page.locator('ion-action-sheet button').filter({ hasText: name }).first().click();
  await page.locator('ion-action-sheet').waitFor({ state: 'detached' }).catch(() => {});
  await page.waitForTimeout(300);
};
// Today: the three tradition tiles open bottom sheets.
const sheet = () => page.locator('ion-modal.energy-sheet.show-modal').last();
const closeSheet = async () => { await sheet().getByRole('button', { name: 'Close' }).click(); await sheet().waitFor({ state: 'detached' }).catch(() => {}); await page.waitForTimeout(500); };
await page.locator('section[aria-label="Energy Calendar"]').first().waitFor();
await page.getByRole('button', { name: /Eastern/ }).first().click();
await sheet().getByText(/Born in the year of the/).waitFor();
await page.waitForTimeout(500); await axe('today-sheet-eastern'); await shot('04a-sheet-eastern');
await closeSheet();
// Today: the Section selector shows one card, and All restores the full page.
await section('Energy Calendar');
if (await page.locator('h2:visible').filter({ hasText: /^Your Day/ }).count()) throw new Error('Today section filter left the horoscope card');
const cal = page.locator('section[aria-label="Energy Calendar"]');
await cal.getByText('Personal day').first().waitFor();
await axe('today-energy-day'); await shot('04b-energy-day');
await cal.getByRole('button', { name: 'Open full reading' }).click();
await sheet().getByText(/Day of the/).waitFor();
await page.waitForTimeout(500); await axe('energy-day-sheet'); await shot('04c-energy-day-sheet');
await closeSheet();
// Week, Month and Year are part of Atlas+: on the free plan they open the paywall.
const closePaywall = async () => {
  await page.locator('ion-modal').getByText('See the whole map.').waitFor();
  await page.locator('ion-modal').getByRole('button', { name: 'Close' }).click();
  await page.locator('ion-modal').getByText('See the whole map.').waitFor({ state: 'hidden' });
};
await cal.locator('ion-segment-button').filter({ hasText: 'Week' }).click();
await closePaywall();
await section('All');
await page.locator('section:visible').filter({ hasText: 'The Atlas Report' }).waitFor();
await tab('Stars').click();
await axe('stars-horoscope'); await shot('05-horoscope');
// Horoscope sharing: Share opens the share window, with the card preview, the networks (links with the
// reading's address) and Save image (this browser has no share sheet, so the card is downloaded).
await page.getByTestId('horoscope-share-button').scrollIntoViewIfNeeded();
if (await page.locator('[data-network]:visible').count()) throw new Error('network buttons shown on the page');
await page.getByTestId('horoscope-share-button').click();
const hShare = page.locator('[data-testid="horoscope-share"]');
await hShare.getByTestId('horoscope-share-preview').waitFor();
const hLink = decodeURIComponent((await hShare.locator('[data-network="whatsapp"]').getAttribute('href')) ?? '');
if (!/celestialatlas\.app\/horoscope\?sign=\w+&period=daily&d=\d{4}-\d{2}-\d{2}&m=\d{1,2}&lang=en/.test(hLink)) throw new Error(`horoscope share link: ${hLink}`);
for (const n of ['facebook', 'x', 'bluesky', 'pinterest', 'whatsapp', 'email', 'link']) await hShare.locator(`[data-network="${n}"]`).waitFor();
await page.waitForTimeout(400); await shot('05b-horoscope-share');
const [hCard] = await Promise.all([page.waitForEvent('download'), hShare.getByTestId('horoscope-share-image').click()]);
const hPath = `${out}/share-card-horoscope.png`;
await hCard.saveAs(hPath);
const hPng = fs.readFileSync(hPath);
if (hPng.toString('ascii', 1, 4) !== 'PNG' || hPng.readUInt32BE(16) !== 1080 || hPng.readUInt32BE(20) !== 1350) throw new Error('horoscope card is not a 1080 × 1350 PNG');
await page.getByText('Horoscope card saved and link copied.').waitFor();
await axe('horoscope-share');
await hShare.getByRole('button', { name: 'Close' }).click();
await hShare.waitFor({ state: 'detached' });
// Pick another sign from the sign selector.
await page.locator('ion-select').filter({ hasText: 'Sign' }).first().click();
await page.getByRole('button', { name: /^Gemini/ }).or(page.getByRole('radio', { name: /^Gemini/ })).first().click();
await page.locator('section').filter({ hasText: 'Gemini' }).first().waitFor();
await axe('stars-sign-selected'); await shot('05b-horoscope-gemini');
await section('Birth Chart');
await page.locator('svg[role=img]').waitFor();
await axe('stars-chart'); await shot('06-chart');
// Each element and modality opens its description, with the placements counted on its card.
for (const [kind, name, sign] of [['element', 'Fire', 'Leo'], ['element', 'Earth', 'Virgo'], ['element', 'Air', 'Libra'], ['element', 'Water', 'Pisces'], ['modality', 'Cardinal', 'Aries'], ['modality', 'Fixed', 'Leo'], ['modality', 'Mutable', 'Virgo']]) {
  const card = page.locator(`[data-${kind}="${name}"]:visible`);
  const n = Number((await card.textContent()).match(/\d+/)[0]);
  await card.click();
  const sheet = page.locator('ion-modal.energy-sheet.show-modal').filter({ hasText: kind === 'element' ? 'The three signs' : 'The four signs' });
  await sheet.getByRole('heading', { name, exact: true }).waitFor();
  await sheet.getByText(sign, { exact: true }).waitFor();
  const listed = await sheet.locator('[data-evidence]').count();
  if (listed !== n) throw new Error(`${name}: card shows ${n}, sheet lists ${listed}`);
  await page.waitForTimeout(500);
  if (name === 'Fixed' || name === 'Fire') { await axe(`${kind}-sheet`); await page.screenshot({ path: `${out}/06a-${kind}.png` }); }
  await sheet.getByRole('button', { name: 'Close' }).click();
  await sheet.waitFor({ state: 'detached' });
}
await section('Day Chart');
const dayDate = page.getByTestId('day-date');
await dayDate.waitFor();
// The context's time zone is Europe/Paris, so the chart starts at Paris; the arrows move a day and a chosen city is kept.
await page.getByText(/12:00 noon · Paris/).waitFor();
const dayToday = await dayDate.textContent();
await axe('stars-day'); await shot('06b-day-chart');
await page.getByRole('button', { name: 'Next day' }).click();
if ((await dayDate.textContent()) === dayToday) throw new Error('the day chart did not move to the next day');
await page.getByRole('button', { name: 'Back to today' }).click();
if ((await dayDate.textContent()) !== dayToday) throw new Error('the day chart did not return to today');
await page.getByRole('button', { name: 'Change city' }).click();
await page.locator('[data-testid="day-chart"] ion-searchbar input').fill('New York');
await axe('stars-day-city');
await page.locator('[data-testid="day-chart"] ion-item[button]').filter({ hasText: 'New York City' }).first().click();
await page.getByText(/12:00 noon · New York City/).waitFor();
await section('Transits & Moon');
await page.waitForTimeout(400);
await section('Day Chart');
await page.getByText(/12:00 noon · New York City/).waitFor();
await section('Transits & Moon');
await axe('stars-transits'); await shot('07-transits');
await section('Compatibility');
await axe('stars-compat');

await tab('Numbers').click();
await expectTab('numbers');
await axe('numbers'); await shot('08-numbers');
// Pick another number from the number selector.
await page.locator('nav ion-select:visible').nth(1).click();
await page.locator('ion-action-sheet button').filter({ hasText: 'Birthday' }).first().click();
await page.waitForTimeout(300);
if (!(await page.locator('ion-select:visible').filter({ hasText: 'Birthday' }).count())) throw new Error('number selector did not change');
// Numbers sharing: each tab offers a share icon whose window carries that tab's link and card.
const numbersShare = async (name, re) => {
  const btn = page.locator('[data-testid="numbers-share-button"]:visible').first();
  await btn.click();
  const sheet = page.locator('[data-testid="numbers-share"]');
  await sheet.getByTestId('numbers-share-preview').waitFor();
  const link = await sheet.locator('[data-network="whatsapp"]').getAttribute('href');
  if (!re.test(decodeURIComponent(link ?? ''))) throw new Error(`numbers ${name} share link: ${link}`);
  await page.waitForTimeout(300); await shot(`08-numbers-share-${name}`);
  await axe(`numbers-share-${name}`);
  await sheet.getByRole('button', { name: 'Close' }).click();
  await sheet.waitFor({ state: 'hidden' });
};
await numbersShare('core', /celestialatlas\.app\/numbers\?type=birthday&n=\d+&lang=en/);
await section('Cycles'); await axe('numbers-cycles');
await numbersShare('cycles', /celestialatlas\.app\/numbers\?type=cycles&y=\d+&m=\d+&d=\d+&date=\d{4}-\d{2}-\d{2}&lang=en/);
await section('Lucky numbers');
const lucky = page.locator('[data-testid="lucky-numbers"]:visible');
const luckyValues = (await lucky.locator('button[aria-pressed]').allInnerTexts()).map(Number);
if (luckyValues.length !== 6 || new Set(luckyValues).size !== 6 || luckyValues.some(v => v < 1 || v > 49)) throw new Error(`lucky numbers: ${luckyValues}`);
await lucky.locator('button[aria-pressed]').nth(1).click();
if (!/[×+].*\s=\s\d+|^Personal Day \d/.test(await lucky.getByRole('status').innerText())) throw new Error('a lucky number does not show its source');
await axe('numbers-lucky'); await shot('08-numbers-lucky');
await numbersShare('lucky', /celestialatlas\.app\/numbers\?type=lucky&v=\d+(-\d+){5}&date=\d{4}-\d{2}-\d{2}&lang=en/);
await section('Compatibility');
await pick(page, 'Their birth date', '1988-03-14');
await axe('numbers-compat');
await numbersShare('compat', /celestialatlas\.app\/numbers\?type=compat&a=\d+&b=\d+&lang=en/);

// Ask the Atlas: opens from Tarot, answers, reads the answer out, and shares it with its link and card.
await tab('Tarot').click();
await page.getByTestId('ask-card').click();
const globe = page.getByTestId('ask-globe');
await globe.waitFor();
await expectTab('tarot');
await axe('ask'); await shot('08b-ask');
if (await page.getByTestId('ask-share-button').count()) throw new Error('share is offered before there is an answer');
await globe.click();
const said = page.getByTestId('ask-answer');
await page.waitForFunction(() => document.querySelector('[data-testid="ask-answer"]')?.textContent, null, { timeout: 8000 });
const firstAnswer = await said.textContent();
await axe('ask-answer'); await shot('08c-ask-answer');
await page.getByTestId('ask-share-button').click();
const aShare = page.locator('[data-testid="ask-share"]');
await aShare.getByTestId('ask-share-preview').waitFor();
const aLink = decodeURIComponent((await aShare.locator('[data-network="whatsapp"]').getAttribute('href')) ?? '');
if (!/celestialatlas\.app\/ask\?a=\d{1,2}&lang=en/.test(aLink) || !aLink.includes(firstAnswer)) throw new Error(`ask share link: ${aLink}`);
await page.waitForTimeout(400); await shot('08d-ask-share');
const [aCard] = await Promise.all([page.waitForEvent('download'), aShare.getByTestId('ask-share-image').click()]);
await aCard.saveAs(`${out}/share-card-ask.png`);
const aPng = fs.readFileSync(`${out}/share-card-ask.png`);
if (aPng.toString('ascii', 1, 4) !== 'PNG' || aPng.readUInt32BE(16) !== 1080 || aPng.readUInt32BE(20) !== 1350) throw new Error('answer card is not a 1080 × 1350 PNG');
await axe('ask-share');
await aShare.getByRole('button', { name: 'Close' }).click();
await aShare.waitFor({ state: 'detached' });
// A phone can take the drawing away: the globe made again still carries its answer.
const dieWhites = () => page.evaluate(async () => {
  await new Promise(r => setTimeout(r, 1200));
  const live = document.querySelector('[data-testid="ask-globe"] canvas');
  return new Promise(r => requestAnimationFrame(() => {
    const c = document.createElement('canvas'); c.width = live.width; c.height = live.height;
    const g = c.getContext('2d'); g.drawImage(live, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 215 && d[i + 2] > 205) n++;
    r(n);
  }));
});
const lettersBefore = await dieWhites();
await page.evaluate(() => { const c = document.querySelector('[data-testid="ask-globe"] canvas'); c.dataset.old = '1'; c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext(); });
await page.waitForFunction(() => { const c = document.querySelector('[data-testid="ask-globe"] canvas'); return c && !c.dataset.old; });
const lettersAfter = await dieWhites();
if (lettersBefore < 50 || lettersAfter < lettersBefore * 0.5) throw new Error(`the answer was lost with the drawing: ${lettersBefore} then ${lettersAfter}`);
console.log('ask: lettering before and after losing the drawing', lettersBefore, lettersAfter);
await globe.click();
await page.waitForFunction(was => { const a = document.querySelector('[data-testid="ask-answer"]')?.textContent; return a && a !== was; }, firstAnswer, { timeout: 8000 });
await page.goBack();
await expectTab('tarot');

await tab('Tarot').click();
await axe('tarot-decks'); await shot('09-tarot-decks');
// Free: the one-card Daily Draw with the Traditional deck; other decks and spreads open the paywall.
await page.getByText('Every deck and spread is part of Atlas+.').waitFor();
await page.locator('ion-card').filter({ hasText: 'Neon Circuit' }).first().click();
await closePaywall();
await page.locator('ion-card').filter({ hasText: 'Traditional' }).first().click();
await page.locator('ion-item').filter({ hasText: 'Past, Present, Future' }).first().click();
await closePaywall();
await page.locator('ion-item').filter({ hasText: 'Daily Draw' }).first().click();
await page.getByText('Your Reading').waitFor({ timeout: 5000 });
await axe('tarot-result-free'); await shot('10-tarot-result');
await page.getByText(/Badge earned: .*Daily Draw/).waitFor({ timeout: 5000 });
await page.getByRole('button', { name: 'Save to journal' }).click();
// The journal toast shows first, then the badge.
await page.getByText('Saved to your journal').first().waitFor({ timeout: 3000 });
await page.getByText(/Badge earned: .*First Entry/).waitFor({ timeout: 6000 });

await tab('More').click();
await page.getByRole('button', { name: /Current plan.*Upgrade/ }).click();
await page.locator('ion-modal').getByText('See the whole map.').waitFor();
await axe('paywall'); await shot('11-paywall');
await page.getByRole('button', { name: 'Start 3-day free trial' }).click();

// Atlas+: the Energy Calendar's Week, Month and Year.
await tab('Today').click();
await section('Energy Calendar');
for (const [scope, text] of [['Week', 'The Moon moves through'], ['Month', 'Personal month'], ['Year', 'Personal year']]) {
  await cal.locator('ion-segment-button').filter({ hasText: scope }).click();
  await cal.getByText(text).first().waitFor();
  await axe(`today-energy-${scope.toLowerCase()}`); await shot(`04d-energy-${scope.toLowerCase()}`);
}
await cal.getByRole('button', { name: 'Next' }).click();
await cal.locator('ion-segment-button').filter({ hasText: 'Day' }).click();
await section('All');

// Atlas+: every deck and spread.
for (const deck of ['Traditional', 'The Whimsical Cats', 'Neon Circuit', 'Provençal', 'Silver Age']) {
  await tab('Tarot').click();
  if (await page.getByRole('button', { name: 'Start Over' }).isVisible()) await page.getByRole('button', { name: 'Start Over' }).click();
  await page.locator('ion-card').filter({ hasText: deck }).first().click();
  await page.locator('ion-item').filter({ hasText: 'Past, Present, Future' }).first().click();
  await page.getByText('Your Reading').waitFor({ timeout: 5000 });
  await axe(`tarot-result-${deck}`);
}
// Tarot sharing: the share window carries the reading's link, and Save image draws the card with the deck's art.
await page.getByTestId('tarot-share-button').scrollIntoViewIfNeeded();
await page.getByTestId('tarot-share-button').click();
const tShare = page.locator('[data-testid="tarot-share"]');
await tShare.getByTestId('tarot-share-preview').waitFor();
const tLink = decodeURIComponent((await tShare.locator('[data-network="whatsapp"]').getAttribute('href')) ?? '');
if (!/celestialatlas\.app\/tarot\?spread=ppf&deck=comic&cards=[a-z]+-\d+r?(,|%2C)[a-z]+-\d+r?(,|%2C)[a-z]+-\d+r?&lang=en/.test(tLink)) throw new Error(`tarot share link: ${tLink}`);
for (const n of ['facebook', 'x', 'bluesky', 'pinterest', 'whatsapp', 'email', 'link']) await tShare.locator(`[data-network="${n}"]`).waitFor();
await page.waitForTimeout(400); await shot('10b-tarot-share');
const [tCard] = await Promise.all([page.waitForEvent('download'), tShare.getByTestId('tarot-share-image').click()]);
const tPath = `${out}/share-card-tarot.png`;
await tCard.saveAs(tPath);
const tPng = fs.readFileSync(tPath);
if (tPng.toString('ascii', 1, 4) !== 'PNG' || tPng.readUInt32BE(16) !== 1080 || tPng.readUInt32BE(20) !== 1350) throw new Error('tarot card is not a 1080 × 1350 PNG');
await page.getByText('Reading card saved and link copied.').waitFor();
await axe('tarot-share');
await tShare.getByRole('button', { name: 'Close' }).click();
await tShare.waitFor({ state: 'detached' });
await page.getByRole('button', { name: 'Save to journal' }).click();

await tab('Today').click();
await page.locator('ion-button').filter({ hasText: 'Read my report' }).click();
await page.getByText('Three cards for this season').waitFor();
await page.getByText('How this was calculated').click();
// Three Cards for This Season: each card shows a small card face.
if (await page.locator('[data-report-card] [role="img"]').count() !== 3) throw new Error('Report cards are missing their card faces');
await axe('report'); await shot('12-report');
await page.locator('[data-report-card]').first().scrollIntoViewIfNeeded(); await shot('12b-report-cards');
await page.getByRole('button', { name: 'Save report to journal' }).click();

await tab('More').click();
await section('Journal');
await expectTab('profile');
await page.locator('ion-accordion').filter({ hasText: 'Atlas Report' }).first().locator('ion-item').click();
await axe('journal'); await shot('13-journal');
// Saved entries keep their calculation record IDs, but the journal no longer shows them.
if (await page.getByText(/Records:/).count()) throw new Error('journal entry still shows record IDs');
if (!(await page.getByText('Delete entry').first().isVisible())) throw new Error('expanded journal entry not shown');
// Each section of a saved entry has its own heading.
for (const h of ['Three cards for this season', 'Love']) {
  if (!(await page.locator('h3').filter({ hasText: h }).first().isVisible())) throw new Error(`journal heading missing: ${h}`);
}
await page.locator('ion-accordion').filter({ hasText: 'Atlas Report' }).first().locator('ion-item').click();
await page.locator('ion-accordion').filter({ hasText: 'Past, Present, Future' }).first().locator('ion-item').click();
for (const h of ['What It Means', 'Reading It Together', 'Bringing it together']) {
  await page.locator('ion-accordion').filter({ hasText: 'Past, Present, Future' }).first().locator('h3, h4').filter({ hasText: h }).first().waitFor({ timeout: 5000 });
}
await shot('13b-journal-tarot');

// Badges section: earned badges marked "Earned", the rest with progress or "Not yet earned".
await section('Badges');
if (!page.url().endsWith('/m/profile/badges')) throw new Error(`badges address: ${page.url()}`);
for (const id of ['first_light', 'daily_draw', 'first_entry']) {
  if ((await page.locator(`[data-badge="${id}"]`).getAttribute('data-earned')) !== 'true') throw new Error(`badge not earned: ${id}`);
}
if ((await page.locator('[data-badge="major_arcana"]').getAttribute('data-earned')) !== 'false') throw new Error('Major Arcana earned too early');
await page.locator('[data-badge="major_arcana"]').getByText(/^\d+ of 22$/).waitFor({ timeout: 3000 });
await page.locator('[data-badge="seven_dawns"]').getByText('1 of 7').waitFor({ timeout: 3000 });
await page.getByText('Small marks of time spent with the sky.').waitFor();
// Your Moon: one night after one day, its phases with the reached passages, and Sky Tasks still closed.
const moonCard = page.locator('[data-nights="1"][data-stage="firstLight"]');
await moonCard.getByText('Night 1 of 28').waitFor();
await moonCard.locator('[data-sky="locked"]').waitFor();
if ((await moonCard.locator('li[data-reached="true"]').count()) !== 2) throw new Error('Moon phases reached should be New Moon and First Light');
if (await page.getByText(/no streaks|never goes down|once earned/i).count()) throw new Error('old level wording still shown');
await axe('badges-moon'); await moonCard.screenshot({ path: `${out}/13c-moon.png` });
// Badges are grouped as shields; a tile opens its details.
await page.getByRole('heading', { name: 'Tarot' }).waitFor();
// The badge window shows the shield as it is now (earned or not) above the text.
await page.locator('[data-badge="seven_dawns"]').click();
const sevenDetail = page.locator('[data-badge-detail="seven_dawns"]');
await sevenDetail.getByText(/seven different days/).waitFor();
if ((await sevenDetail.getAttribute('data-earned')) !== 'false') throw new Error('Seven Dawns window shows earned');
await sevenDetail.locator('[data-badge-metal="metal"] canvas').waitFor({ timeout: 15000 });
if (await sevenDetail.getByText(/Earned by|^Earned/).count()) throw new Error('a badge not yet earned is engraved as earned');
await sevenDetail.getByText('1 of 7').waitFor();
if (await sevenDetail.getByTestId('badge-share-button').count()) throw new Error('a badge not yet earned offers sharing');
await axe('badge-detail'); await shot('13e-badge-detail');
await sevenDetail.getByRole('button', { name: /close/i }).click();
await sevenDetail.waitFor({ state: 'detached' });
await page.locator('[data-badge="first_light"]').click();
const firstDetail = page.locator('[data-badge-detail="first_light"]');
await firstDetail.getByText(/^Earned /).last().waitFor();
if ((await firstDetail.getAttribute('data-earned')) !== 'true') throw new Error('First Light window not earned');
// The medal turns over when tapped or with the keyboard, and its back carries the day it was earned.
{
  const medal = firstDetail.locator('[data-badge-metal="metal"]');
  await medal.waitFor({ timeout: 15000 });
  const shows = face => page.waitForFunction(f => document.querySelector('[data-badge-detail="first_light"] canvas')?.dataset.face === f, face, { timeout: 15000 });
  await page.waitForTimeout(2500); await shows('front'); await shot('13f-badge-earned');
  await medal.click(); await shows('back');
  await page.waitForTimeout(2500); await shot('13f-badge-back');
  if (!/^Earned.*\d{4}$/.test((await medal.textContent()) ?? '')) throw new Error(`badge engraving: ${await medal.textContent()}`);
  await medal.press('Enter'); await page.waitForTimeout(1500); await shows('front');
}
// Every badge on the page is drawn as metal.
await page.waitForFunction(() => !document.querySelector('[data-metal="false"]'), null, { timeout: 30000 });
// Share card: earned badges can be shared; this browser has no share sheet, so the PNG is downloaded.
if (await sevenDetail.count()) throw new Error('Seven Dawns window still open');
await firstDetail.getByTestId('badge-share-button').click();
const bShare = page.locator('[data-testid="badge-share"]');
await bShare.getByTestId('badge-share-preview').waitFor();
const bLink = decodeURIComponent((await bShare.locator('[data-network="whatsapp"]').getAttribute('href')) ?? '');
if (!/celestialatlas\.app\/badge\?b=first_light&d=\d{4}-\d{2}-\d{2}&lang=en/.test(bLink)) throw new Error(`badge share link: ${bLink}`);
await page.waitForTimeout(400); await shot('13g-badge-share');
const [cardDownload] = await Promise.all([page.waitForEvent('download'), bShare.getByTestId('badge-share-image').click()]);
const cardPath = `${out}/share-card-first_light.png`;
await cardDownload.saveAs(cardPath);
const png = fs.readFileSync(cardPath);
if (png.toString('ascii', 1, 4) !== 'PNG' || png.readUInt32BE(16) !== 1080 || png.readUInt32BE(20) !== 1080) throw new Error('share card is not a 1080 × 1080 PNG');
if (cardDownload.suggestedFilename() !== 'celestial-atlas-first_light.png') throw new Error(`card file name: ${cardDownload.suggestedFilename()}`);
await page.getByText('Badge card saved and link copied.').waitFor();
await axe('badge-share');
await bShare.getByRole('button', { name: 'Close' }).click();
await bShare.waitFor({ state: 'detached' });
await firstDetail.getByRole('button', { name: /close/i }).click();
await firstDetail.waitFor({ state: 'detached' });
// Special events: a hidden placeholder, and codes need an account (this build has none).
await page.locator('[data-badge="secret"]').getByText('Hidden').waitFor();
await page.locator('[data-testid="badge-code"]').click();
await page.locator('ion-alert:not(.overlay-hidden)').getByText(/Sign in to use a code/).waitFor();
await axe('badge-code'); await shot('13d-badge-code');
await page.locator('ion-alert:not(.overlay-hidden) button').filter({ hasText: /cancel/i }).click();
await page.waitForFunction(() => !document.querySelector('ion-alert:not(.overlay-hidden)'));
await axe('account-badges'); await shot('13c-badges');

await gear().click();
await axe('account-settings'); await shot('14-account-settings');
// The gear sits at the top right of More, and Settings is no longer a section in the menu.
{
  const g = await gear().boundingBox(), vw = page.viewportSize().width;
  if (!g || g.x + g.width < vw - 60 || g.y > 140) throw new Error(`settings gear position: ${JSON.stringify(g)}`);
  if (await page.locator('ion-select-option').filter({ hasText: /^Settings$/ }).count()) throw new Error('Settings still in the menu');
}

// Credits: linked from the Legal group at the bottom of Settings; one page with every attribution.
await page.locator('ion-item').filter({ hasText: /^Credits$/ }).click();
await page.getByRole('heading', { level: 1, name: 'Credits' }).waitFor({ timeout: 5000 });
if (!page.url().endsWith('/m/credits')) throw new Error(`credits address: ${page.url()}`);
for (const t of ['GeoNames', 'Creative Commons Attribution 4.0', 'Astronomy Engine', 'Cormorant Garamond', '@supabase/supabase-js', 'AndroidX', 'Google Play Billing Library']) {
  if ((await page.getByText(t, { exact: false }).count()) === 0) throw new Error(`credits missing ${t}`);
}
await axe('credits'); await shot('14b-credits');
await page.locator('ion-accordion').filter({ hasText: 'MIT License' }).locator('ion-item[slot="header"]').click();
await page.getByText('Permission is hereby granted, free of charge').first().waitFor({ timeout: 5000 });
await page.locator('ion-accordion').filter({ hasText: 'Notices in Google libraries' }).locator('ion-item[slot="header"]').click();
await page.locator('details summary').filter({ hasText: /^Kotlin coroutines$/ }).waitFor({ timeout: 10000 });
await page.locator('details summary').filter({ hasText: /^zlib$/ }).click();
await page.getByText('Jean-loup Gailly', { exact: false }).first().waitFor({ timeout: 5000 });
await axe('credits-open'); await shot('14c-credits-notices');
await page.getByRole('button', { name: 'Back' }).click();
await page.getByRole('region', { name: 'Settings' }).waitFor({ timeout: 5000 });

// Light theme: switch in Settings, then check the main screens for contrast and layout.
await seg('Light').click();
await page.waitForFunction(() => document.documentElement.classList.contains('theme-light'));
await page.waitForTimeout(400);
await axe('light-settings'); await shot('L1-light-settings');
await section('Journal');
await axe('light-journal'); await shot('L2-light-journal');
await section('Badges');
await axe('light-badges'); await shot('L2b-light-badges');
await tab('Today').click();
await axe('light-today'); await shot('L3-light-today');
await tab('Stars').click();
await section('Horoscope');
await axe('light-horoscope'); await shot('L4-light-horoscope');
await section('Birth Chart');
await axe('light-chart'); await shot('L5-light-chart');
await section('Day Chart');
await page.getByTestId('day-date').waitFor();
await axe('light-day'); await shot('L5b-light-day');
await section('Birth Chart');
await tab('Numbers').click();
await axe('light-numbers'); await shot('L6-light-numbers');
await tab('Tarot').click();
await axe('light-tarot'); await shot('L7-light-tarot');
if ((await page.getByText('For reflection and entertainment').count()) !== 0) throw new Error('tarot still shows the caveat');
const lightKept = await page.evaluate(() => localStorage.getItem('atlas_theme'));
if (lightKept !== 'light') throw new Error(`theme not remembered: ${lightKept}`);

// Back navigation goes to the previous tab.
await tab('Stars').click();
await section('Birth Chart');
await shot('15-chart-premium');
const evidenceMarks = await page.locator('[data-evidence]').count();

// Switch the language to Spanish and check the reading content follows.
await tab('More').click();
await gear().click();
await page.locator('ion-select').filter({ hasText: 'English' }).click();
await page.getByRole('radio', { name: 'Español' }).or(page.getByRole('button', { name: 'Español' })).first().click();
await page.locator('ion-tab-bar').getByRole('tab', { name: 'Hoy' }).click();
await page.getByText(/Buen(os días|as tardes|as noches), Amelia\./).waitFor();
await axe('today-es'); await shot('16-today-es');
await page.locator('ion-tab-bar').getByRole('tab', { name: 'Astros' }).or(page.locator('ion-tab-bar').getByRole('tab').nth(1)).first().click();
await axe('stars-es'); await shot('17-stars-es');

console.log(JSON.stringify({ errors, violations, evidenceMarks }, null, 2));
await browser.close();
