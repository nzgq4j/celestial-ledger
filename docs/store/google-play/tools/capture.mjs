// Captures raw app screens for the Play listing from the demo build (vite preview on :4173).
// Fictional sample profile, demo Atlas+ and a sample badge record, all set in the
// browser's storage (no account, no real purchase). Output: raw/*.png at 390x696 CSS px, DPR 3.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
const APP = fileURLToPath(
  new URL("../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");

const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const BASE = "http://localhost:4173/m/";
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 696 },
  deviceScaleFactor: 3,
  timezoneId: "Europe/Paris",
  locale: "en-US",
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const settle = (ms = 1200) => page.waitForTimeout(ms);
// Wait for any toast to clear before each capture.
const shot = async (name) => {
  await settle(900);
  for (const t of await page.locator("ion-toast").all())
    await t.waitFor({ state: "hidden", timeout: 8000 }).catch(() => undefined);
  await settle(500);
  await page.screenshot({ path: `${out}/${name}.png` });
};
// Scroll the visible page so the element sits `offset` px below the top.
const scrollTo = (selector, text, offset = 16) =>
  page.evaluate(
    async ([sel, txt, off]) => {
      const c = [...document.querySelectorAll("ion-content")].find(
        (x) => x.offsetParent !== null,
      );
      const el = await c?.getScrollElement();
      const target = [...document.querySelectorAll(sel)].find(
        (x) => x.offsetParent !== null && (!txt || x.textContent.includes(txt)),
      );
      if (el && target)
        el.scrollTop = Math.max(
          0,
          target.getBoundingClientRect().top + el.scrollTop - off,
        );
    },
    [selector, text, offset],
  );
const toTop = () =>
  page.evaluate(async () => {
    for (const c of document.querySelectorAll("ion-content")) {
      const el = await c.getScrollElement();
      if (el) el.scrollTop = 0;
    }
  });
// Open an address and wait out the splash screen.
async function open(path, ready) {
  await page.goto(BASE + path);
  await page.locator("ion-tab-bar").waitFor({ timeout: 15000 });
  if (ready) await ready();
  await settle(1500);
}
async function section(name) {
  await page
    .locator("ion-select:visible")
    .filter({ hasText: "Section" })
    .first()
    .click();
  await page
    .locator("ion-action-sheet button")
    .filter({ hasText: name })
    .first()
    .click();
  await settle(600);
}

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
await page.evaluate(
  ([p, b, i, j]) => {
    localStorage.setItem("CapacitorStorage.atlas_profile", JSON.stringify(p));
    localStorage.setItem("CapacitorStorage.atlas_premium", "true");
    localStorage.setItem(
      "CapacitorStorage.atlas_theme",
      JSON.stringify("dark"),
    );
    localStorage.setItem("CapacitorStorage.atlas_badges", JSON.stringify(b));
    localStorage.setItem(
      "CapacitorStorage.atlas_intentions",
      JSON.stringify(i),
    );
    localStorage.setItem("CapacitorStorage.atlas_journal", JSON.stringify(j));
  },
  [profile, badges, intentions, [reflection]],
);

// 1. Today: the three traditions and the day's energy.
await open("today", () =>
  page.getByText(/Good (morning|afternoon|evening), Amelia\./).waitFor(),
);
await toTop();
await shot("01-today");

// 2. Energy Calendar, month view.
await page
  .locator("ion-segment-button")
  .filter({ hasText: "Month" })
  .first()
  .click();
await settle(800);
await scrollTo("h2", "Energy Calendar", 96);
await shot("02-energy");

// 3. Intentions: the sample intention's detail view, opened from Today.
await open("today", () =>
  page.getByRole("heading", { name: "Your Intentions" }).waitFor(),
);
await page
  .getByRole("button", { name: /^Make time for the work I love/ })
  .first()
  .click();
await page.locator("ion-modal.energy-sheet").getByText("Timeline").waitFor();
await settle(900);
await shot("03-intentions");

// 4. Birth chart.
await open("stars", () =>
  page.getByText("Lucky no.", { exact: false }).first().waitFor(),
);
await section("Birth chart");
await page.locator("svg[role=img]").first().waitFor();
await toTop();
await shot("04-chart");
// The chart wheel alone, for the feature graphic.
await page
  .locator("svg[role=img]")
  .first()
  .screenshot({ path: `${out}/wheel.png` });

// 5. Numbers.
await open("numbers");
await toTop();
await shot("05-numbers");

// 6. Tarot: a chosen, illustrated upright reading (The Magician, The Star, The Sun).
// drawSpread takes floor(r * remaining) for each card and r < 0.5 for reversed.
await open("tarot", () => page.getByText("Traditional").first().waitFor());
await page
  .locator("ion-card")
  .filter({ hasText: "Traditional" })
  .first()
  .click();
await page.evaluate(() => {
  const q = [1.5 / 78, 0.9, 16.5 / 77, 0.9, 17.5 / 76, 0.9];
  const orig = Math.random;
  Math.random = () => (q.length ? q.shift() : orig());
});
await page
  .locator("ion-item")
  .filter({ hasText: "Past, Present, Future" })
  .first()
  .click();
await page.getByText("What it means").first().waitFor({ timeout: 8000 });
await scrollTo("h1, h2", "Your Reading", 60);
await shot("06-tarot");

// 7. The Atlas Report.
await open("today", () => page.getByText("Read my report").waitFor());
await page.getByRole("button", { name: "Read my report" }).click();
await page.getByText("Three Cards for This Season").waitFor();
await toTop();
await shot("07-report");

// 8. Badges: level, constellation and badges.
await open("profile/badges", () => page.locator("[data-level]").waitFor());
await scrollTo("h2", "Your level", 18);
await shot("08-badges");

console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
