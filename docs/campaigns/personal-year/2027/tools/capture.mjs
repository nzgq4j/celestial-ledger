// Captures the raw screens for the 2027 Personal Year custom store listing from the demo build
// (vite preview on :4173), with the clock set to 5 January 2027 so the campaign card is showing.
// Same approach as docs/store/google-play/tools/capture.mjs: the fictional sample profile
// (Amelia Rose Laurent, 28 July 1991, Personal Year 1 in 2027) and demo Atlas+ in the browser's
// storage, no account, no purchase. The last screen is the public calculator on the live website.
// Output: raw/*.png at 390x696 CSS px, DPR 3.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
const APP = fileURLToPath(
  new URL("../../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");

const out = process.argv[2];
const SITE = process.argv[3] ?? "https://www.celestialatlas.app";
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
await page.clock.setFixedTime(new Date("2027-01-05T09:30:00+01:00"));
// Captures are not visits: keep them out of the campaign counts.
await page.route("**/api/campaign/count", (r) =>
  r.fulfill({ status: 204, body: "" }),
);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const settle = (ms = 1200) => page.waitForTimeout(ms);
const shot = async (name) => {
  await settle(900);
  await page.screenshot({ path: `${out}/${name}.png` });
};
// Close any sheet the app opened on its own (a Moon or badge notice).
async function closeSheets() {
  for (
    let i = 0;
    i < 3 && (await page.locator("ion-modal.show-modal").count());
    i++
  ) {
    await page
      .locator("ion-modal.show-modal")
      .last()
      .locator("ion-button[aria-label]")
      .first()
      .click()
      .catch(() => page.keyboard.press("Escape"));
    await settle(700);
  }
}
async function open(path) {
  await page.goto(BASE + path);
  await page.locator("ion-tab-bar").waitFor({ timeout: 15000 });
  await settle(3500);
  await closeSheets();
}
// Scroll the visible page so the element sits `offset` px below the top.
const scrollTo = (selector, offset = 16) =>
  page.evaluate(
    async ([sel, off]) => {
      const c = [...document.querySelectorAll("ion-content")].find(
        (x) => x.offsetParent !== null,
      );
      const el = await c?.getScrollElement();
      const target = [...document.querySelectorAll(sel)].find(
        (x) => x.offsetParent !== null,
      );
      if (el && target)
        el.scrollTop = Math.max(
          0,
          target.getBoundingClientRect().top + el.scrollTop - off,
        );
    },
    [selector, offset],
  );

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
await page.goto(BASE);
await page.evaluate((p) => {
  localStorage.setItem("CapacitorStorage.atlas_profile", JSON.stringify(p));
  localStorage.setItem("CapacitorStorage.atlas_premium", "true");
  localStorage.setItem("CapacitorStorage.atlas_theme", JSON.stringify("dark"));
}, profile);

// 1. Today: the 2027 Personal Year card.
await open("today");
const card = page.locator('[data-campaign="personal_year_2027"]');
await card.waitFor();
await scrollTo('[data-campaign="personal_year_2027"]', 150);
await shot("01-card");

// 2. The reflection sheet, with two answers written in.
await card.getByRole("button", { name: "Write my 2027 reflection" }).click();
await settle(900);
const answers = page.locator("ion-modal ion-textarea textarea");
await answers.nth(0).fill("Sign up for the spring drawing course.");
await answers
  .nth(1)
  .fill("Why I keep putting my own projects after everyone else's.");
await settle(400);
await shot("02-reflection");

// 3. Saved as one journal entry.
await page
  .locator("ion-modal")
  .getByRole("button", { name: "Save to journal" })
  .click();
await settle(1200);
await open("journal");
await page.getByText("My 2027 reflection").first().click();
await settle(800);
await scrollTo("h2", 8);
await page.evaluate(async () => {
  const c = [...document.querySelectorAll("ion-content")].find(
    (x) => x.offsetParent !== null,
  );
  const el = await c?.getScrollElement();
  const t = [...document.querySelectorAll("*")].find(
    (x) =>
      x.children.length === 0 &&
      x.textContent === "My 2027 reflection" &&
      x.offsetParent !== null,
  );
  if (el && t)
    el.scrollTop = Math.max(
      0,
      t.getBoundingClientRect().top + el.scrollTop - 190,
    );
});
await shot("03-journal");

// 4. The Energy Calendar at January 2027 (month view, demo Atlas+).
await open("today?energy=2027-01");
await scrollTo('section[aria-label="Energy Calendar"]', 8);
await shot("04-energy");

// 5. Numbers › Cycles: the card above the Personal Year, Month and Day.
await open("numbers/cycles");
await scrollTo('[data-campaign="personal_year_2027"]', 150);
await shot("05-numbers");

// 6. The website calculator (no app code, no account): result for 28 July.
await page.goto(`${SITE}/personal-year-calculator`, {
  waitUntil: "networkidle",
});
await page.selectOption("#py-month", "7");
await page.selectOption("#py-day", "28");
await page.click("form button[type=submit]");
await page.locator("#py-result-heading").waitFor();
await page.evaluate(() => {
  const r = document.querySelector(".py-result");
  if (r) window.scrollTo(0, r.getBoundingClientRect().top + scrollY - 76);
});
await shot("06-calculator");

await browser.close();
if (errors.length) console.error(errors);
console.log("done");
