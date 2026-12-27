// Screenshots for Support (More › Settings › Support): the guides' step-by-step images.
// Run against the demo build (no account settings at build time), served by
// `npx vite preview --port 4173`, then: node scripts/support-shots.mjs
// A fictional sample profile, demo Atlas+, a sample badge record and a sample intention are
// set in the browser's storage, as for the store screenshots (docs/store/google-play/tools/capture.mjs).
// Output: public/help/<name>.webp at 390x696 CSS px, DPR 2. Needs sharp (installed at the repo root).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(`${APP}package.json`);
const { chromium } = require('playwright');
const sharp = createRequire(path.join(APP, '../package.json'))('sharp');

const OUT = path.join(APP, 'public/help');
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const BASE = 'http://localhost:4173/m/';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 696 }, deviceScaleFactor: 2, timezoneId: 'Europe/Paris', locale: 'en-US' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
const settle = (ms = 900) => page.waitForTimeout(ms);
const made = [];
async function shot(name) {
  await settle(700);
  for (const t of await page.locator('ion-toast').all()) await t.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => undefined);
  await settle(300);
  // The demo build labels its pretend plan for testers; members see the production wording.
  await page.evaluate(() => {
    const swap = { 'Cancel trial': 'Manage', 'Cancel anytime. Demo only — no payment is taken.': 'Cancel anytime.' };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) { const t = n.nodeValue.trim(); if (swap[t]) n.nodeValue = swap[t]; }
  });
  const png = await page.screenshot();
  await sharp(png).webp({ quality: 72 }).toFile(path.join(OUT, `${name}.webp`));
  made.push(name);
}
/** Scroll the visible page so the element sits `offset` px below the top. */
const scrollTo = (selector, text, offset = 16) => page.evaluate(async ([sel, txt, off]) => {
  const c = [...document.querySelectorAll('ion-content')].reverse().find(x => x.offsetParent !== null);
  const el = await c?.getScrollElement();
  const target = [...document.querySelectorAll(sel)].find(x => x.offsetParent !== null && (!txt || x.textContent.includes(txt)));
  if (el && target) el.scrollTop = Math.max(0, target.getBoundingClientRect().top + el.scrollTop - off);
}, [selector, text, offset]);
const toTop = () => page.evaluate(async () => {
  for (const c of document.querySelectorAll('ion-content')) { const el = await c.getScrollElement(); if (el) el.scrollTop = 0; }
});
async function open(p, ready) {
  await page.goto(BASE + p);
  await page.locator('ion-tab-bar').waitFor({ timeout: 15000 });
  if (ready) await ready();
  await settle(1200);
}
const want = name => !only.length || only.some(o => name.startsWith(o));

// A fictional person (Amelia Rose Laurent, 28 July 1991, 06:45, Avignon) and demo Atlas+.
const profile = {
  name: "Amelia Rose Laurent",
  date: "1991-07-28",
  time: "06:45",
  timeUnknown: false,
  place: {
    id: 3035681,
    name: "Avignon",
    region: "Provence-Alpes-Côte d'Azur",
    country: "France",
    lat: 43.9493,
    lon: 4.8055,
    timeZone: "Europe/Paris",
  },
};
// A sample badge record: a few weeks of use, badges in five groups (First Quarter level).
const at = (d) => `2026-${d}T08:30:00.000Z`;
const badges = {
  earned: {
    first_light: at("11-20"),
    first_entry: at("11-20"),
    daily_draw: at("11-21"),
    seven_dawns: at("11-26"),
    full_moon: at("11-24"),
    new_moon: at("12-09"),
    chart_explorer: at("11-22"),
    four_suits: at("12-02"),
  },
  checkInDays: 21,
  lastCheckIn: "2026-12-17",
  majors: [0, 1, 6, 10, 17, 19],
  kinds: ["tarot", "horoscope"],
  events: [],
  seasons: [7, 8],
  animals: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  cards: [
    "major-0",
    "major-1",
    "major-6",
    "major-10",
    "major-17",
    "major-19",
    "cups-2",
    "wands-4",
    "swords-9",
    "pentacles-1",
  ],
  sections: ["horoscope", "chart", "transits", "compat"],
  numbers: ["lifePath", "expression"],
  pillars: [],
};
// A sample intention (set from the Leo horoscope) with three connections and a reflection.
// The First Quarter Moon of 17 Dec 2026 is in Pisces; each link's themes are the ones it shares.
const reflection = {
  id: 9001,
  type: "reflection",
  title: "Reflection · Make time for the work I love",
  body: "Two quiet mornings this week went to drawing. It felt easier once I stopped waiting for a free day.",
  date: "2026-12-14T07:40:00.000Z",
};
const iso = (d, t = "08:30") => `2026-${d}T${t}:00.000Z`;
const link = (id, ref, themes, created, journalEntryId = null) => ({
  id,
  kind: ref.kind,
  key: id,
  ref,
  journalEntryId,
  themes,
  state: "saved",
  createdAt: created,
});
const intentions = [
  {
    id: "sample-intention-1",
    statement: "Make time for the work I love",
    description: null,
    themes: ["creativity", "purpose", "confidence"],
    origin: { kind: "horoscope", sign: 4, period: "daily", date: "2026-12-06" },
    duration: "lunar_cycle",
    startsOn: "2026-12-06",
    endsOn: "2027-01-04",
    reviewOn: "2026-12-28",
    status: "active",
    notify: true,
    createdAt: iso("12-06"),
    updatedAt: iso("12-14"),
    closedAt: null,
    history: [{ action: "created", at: iso("12-06"), detail: {} }],
    links: [
      link(
        "l1",
        { kind: "horoscope", sign: 4, period: "daily", date: "2026-12-06" },
        ["creativity", "confidence"],
        iso("12-06"),
      ),
      link(
        "l2",
        {
          kind: "card_of_day",
          card: "major-17",
          reversed: false,
          date: "2026-12-09",
        },
        ["purpose"],
        iso("12-09", "09:10"),
      ),
      link(
        "l3",
        {
          kind: "journal",
          entryId: "9001",
          type: "reflection",
          date: "2026-12-14",
        },
        [],
        iso("12-14", "07:40"),
        "9001",
      ),
      link(
        "l4",
        { kind: "lunation", phase: 2, sign: 11, date: "2026-12-17" },
        ["confidence"],
        iso("12-17", "10:05"),
      ),
    ],
  },
];

await page.goto(BASE);
await page.evaluate(([p, b, i, j]) => {
  localStorage.setItem('CapacitorStorage.atlas_profile', JSON.stringify(p));
  localStorage.setItem('CapacitorStorage.atlas_premium', 'true');
  localStorage.setItem('CapacitorStorage.atlas_theme', JSON.stringify('dark'));
  localStorage.setItem('CapacitorStorage.atlas_badges', JSON.stringify(b));
  localStorage.setItem('CapacitorStorage.atlas_intentions', JSON.stringify(i));
  localStorage.setItem('CapacitorStorage.atlas_journal', JSON.stringify(j));
  // Nine nights into the Moon's cycle, checked in today, its stage already shown (no welcome sheet).
  const day = new Date().toLocaleDateString('en-CA');
  localStorage.setItem('CapacitorStorage.atlas_moon', JSON.stringify({
    nights: 9, lastDay: day, fullUntil: null, signs: [4, 10], rounds: 0,
    stars: [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 2, 0], taskWindow: null, tasksDone: ['journal'], tasksOpen: true, shown: 7,
  }));
}, [profile, badges, intentions, [reflection]]);

// SHOTS

const sheet = () => page.locator('ion-modal.energy-sheet').last();
const closeSheets = async () => { await page.keyboard.press('Escape').catch(() => undefined); await settle(600); };

// Settings › Help › Support, and the gear on the More page.
if (want('nav-')) {
  await open('profile');
  await toTop();
  await shot('nav-more');
  await open('profile/settings');
  await scrollTo('h2', 'Help', 120);
  await shot('nav-settings-support');
  await open('today', () => page.getByText(/Good (morning|afternoon|evening), Amelia\./).waitFor());
  await toTop();
  await shot('nav-today');
}

// Intentions: from a reading to a set intention.
const setIntentions = list => page.evaluate(l => localStorage.setItem('CapacitorStorage.atlas_intentions', JSON.stringify(l)), list);
if (want('int-')) {
  await setIntentions([]);
  await open('today', () => page.getByText('Full horoscope').first().waitFor());
  await scrollTo('section', 'Full horoscope', 70);
  await scrollTo('h2, h3', 'Your Day', 70);
  await shot('int-01-reading');
  const card = page.locator('section').filter({ hasText: 'Full horoscope' }).first();
  await card.getByRole('button', { name: 'Set an intention' }).click();
  await sheet().getByText('Your intention').first().waitFor();
  await settle(900);
  await shot('int-02-sheet');
  await sheet().locator('textarea').first().fill('Say plainly what I need');
  await sheet().getByRole('button', { name: 'Communication' }).click().catch(() => undefined);
  await settle(400);
  await scrollTo('ion-modal.energy-sheet h3, ion-modal.energy-sheet h2, ion-modal.energy-sheet p, ion-modal.energy-sheet label', 'Themes', 90);
  await shot('int-03-themes');
  await scrollTo('ion-modal.energy-sheet h3, ion-modal.energy-sheet h2, ion-modal.energy-sheet p, ion-modal.energy-sheet label, ion-modal.energy-sheet span', 'For how long', 40);
  await shot('int-04-duration');
  await scrollTo('ion-modal.energy-sheet h3, ion-modal.energy-sheet h2, ion-modal.energy-sheet p, ion-modal.energy-sheet label, ion-modal.energy-sheet span', 'A first reflection', 60);
  await shot('int-05-reflection');
  await closeSheets();
  await setIntentions(intentions);

  // The sample intention on Today, its detail view, timeline and actions.
  await open('today', () => page.getByRole('heading', { name: 'Your Intentions' }).waitFor());
  await scrollTo('h2, h3', 'Your Intentions', 70);
  await shot('int-06-today');
  await page.getByRole('button', { name: /^Make time for the work I love/ }).first().click();
  await sheet().getByText('Timeline').waitFor();
  await settle(900);
  await shot('int-07-detail');
  await scrollTo('ion-modal.energy-sheet h2, ion-modal.energy-sheet h3, ion-modal.energy-sheet p, ion-modal.energy-sheet span', 'Timeline', 40);
  await shot('int-08-timeline');
  await toTop();
  await sheet().getByRole('button', { name: 'More actions' }).click();
  await settle(900);
  await shot('int-09-actions');
  await page.keyboard.press('Escape'); await settle(600);
  await sheet().getByRole('button', { name: 'Reflect', exact: true }).click();
  await settle(700);
  await shot('int-10-reflect');
  await closeSheets();

  // Connecting another reading: the Intention button on the card of the day.
  await open('today', () => page.getByRole('button', { name: 'Full tarot reading' }).first().waitFor());
  await scrollTo('section', 'Full tarot reading', 70);
  const cardOfDay = page.locator('section').filter({ hasText: 'Full tarot reading' }).first();
  await cardOfDay.getByRole('button', { name: /^(Intention|Connected to)/ }).first().click();
  await settle(900);
  await shot('int-11-connect');
  await page.keyboard.press('Escape'); await settle(500);

  // The reflection in the journal.
  await open('profile');
  await toTop();
  await shot('int-12-journal');
}

// One screen per topic. A step that fails is reported and the rest carry on.
const failed = [];
async function step(name, fn) {
  if (!want(name)) return;
  try { await fn(); await shot(name); } catch (e) { failed.push(`${name}: ${String(e).split('\n')[0]}`); }
  await page.keyboard.press('Escape').catch(() => undefined);
}
await step('scr-energy-sheet', async () => {
  await open('today', () => page.locator('button', { hasText: 'Life Path' }).first().waitFor());
  await page.locator('button', { hasText: 'Life Path' }).first().click();
  await settle(1000);
});
await step('scr-stars-horoscope', () => open('stars/horoscope', () => page.getByRole('button', { name: 'Share' }).first().waitFor()));
await step('scr-share', async () => {
  await open('stars/horoscope', () => page.getByRole('button', { name: 'Share' }).first().waitFor());
  await page.getByRole('button', { name: 'Share' }).first().click();
  await page.getByText('Share this reading').first().waitFor();
  await settle(1500);
});
await step('scr-stars-chart', () => open('stars/chart'));
await step('scr-stars-day', () => open('stars/day', () => page.getByTestId('day-date').waitFor()));
await step('scr-stars-transits', () => open('stars/transits'));
await step('scr-stars-compat', () => open('stars/compat'));
await step('scr-numbers-core', () => open('numbers/core'));
await step('scr-numbers-cycles', () => open('numbers/cycles'));
await step('scr-numbers-lucky', () => open('numbers/lucky'));
await step('scr-numbers-compat', () => open('numbers/compat'));
await step('scr-tarot', () => open('tarot'));
await step('scr-report', () => open('report'));
await step('scr-journal-entry', async () => {
  await open('profile', () => page.getByText('Make time for the work I love').first().waitFor());
  await page.getByText('Reflection · Make time for the work I love').first().click().catch(() => page.getByText('Make time for the work I love').first().click());
  await settle(900);
});
await step('scr-intentions-page', () => open('profile/intentions'));
await step('scr-reading-room', () => open('profile/reading'));
await step('scr-charts', () => open('profile/charts'));
await step('scr-badges', () => open('profile/badges'));
await step('scr-badges-wheel', async () => {
  await open('profile/badges');
  await scrollTo('h2, h3', 'Zodiac Wheel', 70);
});
await step('scr-badges-groups', async () => {
  await open('profile/badges');
  await scrollTo('p', 'Small marks of time', 150);
});
await step('scr-settings', async () => { await open('profile/settings'); await toTop(); });
await step('scr-settings-notifications', async () => { await open('profile/settings'); await scrollTo('h2', 'Notifications', 70); });
await step('scr-paywall', async () => {
  await page.evaluate(() => localStorage.setItem('CapacitorStorage.atlas_premium', 'false'));
  await open('profile', () => page.getByRole('button', { name: 'Upgrade' }).first().waitFor());
  await page.getByRole('button', { name: 'Upgrade' }).first().click();
  await settle(1500);
});
await page.evaluate(() => localStorage.setItem('CapacitorStorage.atlas_premium', 'true'));
if (failed.length) console.log(JSON.stringify({ failed }, null, 2));

console.log(JSON.stringify({ made, errors }, null, 2));
await browser.close();
