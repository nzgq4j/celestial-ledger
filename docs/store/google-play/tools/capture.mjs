// Captures raw app screens for the Play listing from the demo build (vite preview on :4173).
// Fictional sample profile; demo billing (no real purchase). Output: raw/*.png at 390x696 CSS px, DPR 3.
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
const BASE = "http://localhost:4173/";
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
const toTop = () =>
  page.evaluate(async () => {
    const c = document.querySelector("ion-content");
    const el = await c?.getScrollElement();
    if (el) el.scrollTop = 0;
  });
async function pick(label, value) {
  await page.locator(".picker-field").filter({ hasText: label }).click();
  const sheet = page.locator("ion-modal.picker-sheet").last();
  const dt = sheet.locator("ion-datetime");
  await dt.waitFor();
  await page.waitForTimeout(400);
  await dt.evaluate((el, v) => {
    el.value = v;
  }, value);
  await sheet.getByRole("button", { name: "Done" }).click();
  await page.waitForTimeout(500);
}
const seg = (name) =>
  page.locator("ion-segment-button").filter({ hasText: name }).first();
const tab = (name) => page.locator("ion-tab-bar").getByRole("tab", { name });
// Stars and Numbers sections are chosen from the "Section" selector (an action sheet).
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
  await page.waitForTimeout(400);
}

// Onboarding with a fictional person.
await page.goto(BASE);
await page.getByText("Build my atlas").waitFor({ timeout: 10000 });
await page.getByText("Build my atlas").click();
await page
  .locator("ion-input")
  .filter({ hasText: "Full birth name" })
  .locator("input")
  .fill("Amelia Rose Laurent");
await page.getByRole("button", { name: "Continue" }).click();
await pick("Date of birth", "1991-07-28");
await pick("Time of birth", "2000-01-01T06:45:00");
await page.getByRole("button", { name: "Continue" }).click();
await page.locator("ion-searchbar input").fill("Avignon");
await page
  .locator("ion-item[button]")
  .filter({ hasText: "Avignon" })
  .first()
  .click();
await page.getByText(/Time zone Europe\/Paris/).waitFor();
await page.getByRole("button", { name: "Create my atlas" }).click();
await page.getByText(/Good (morning|afternoon|evening), Amelia\./).waitFor();

// Demo Atlas+ trial so the Atlas+ screens can be shown.
await tab("Account").click();
await page.getByRole("button", { name: /Current plan.*Upgrade/ }).click();
await page.locator("ion-modal").getByText("See the whole map.").waitFor();
await page.getByRole("button", { name: "Start 3-day free trial" }).click();
await settle(800);

await tab("Today").click();
await toTop();
await shot("01-today");

await tab("Stars").click();
await toTop();
await shot("02-horoscope");
await section("Birth chart");
await page.locator("svg[role=img]").waitFor();
await toTop();
await shot("03-chart");
// The chart wheel alone, for the feature graphic.
await page
  .locator("svg[role=img]")
  .first()
  .screenshot({ path: `${out}/wheel.png` });

await tab("Numbers").click();
await toTop();
await shot("04-numbers");

await tab("Tarot").click();
await toTop();
await page
  .locator("ion-card")
  .filter({ hasText: "Traditional" })
  .first()
  .click();
// A chosen, illustrated upright reading for the listing: The Magician, The Star, The Sun.
// drawSpread takes floor(r * remaining) for each card and r < 0.5 for reversed.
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
await page.getByText("What it means").waitFor({ timeout: 8000 });
// Start the view at the reading's heading, above the cards.
await page.evaluate(async () => {
  const c = document.querySelector("ion-content");
  const el = await c.getScrollElement();
  const h = [...document.querySelectorAll("h1")].find((x) =>
    x.textContent.includes("Your Reading"),
  );
  el.scrollTop = Math.max(0, h.getBoundingClientRect().top + el.scrollTop - 60);
});
await shot("05-tarot");
await page.getByRole("button", { name: "Save to journal" }).click();

await tab("Today").click();
await page.locator("ion-card").filter({ hasText: "Read my report" }).click();
await page.getByText("Three cards for this season").waitFor();
await toTop();
await shot("06-report");
await page.getByRole("button", { name: "Save report to journal" }).click();

await tab("Account").click();
await seg("Journal").click();
await toTop();
await page
  .locator("ion-accordion")
  .filter({ hasText: "Atlas Report" })
  .first()
  .locator("ion-item")
  .click();
await shot("07-journal");

// Badges earned along the way.
await seg("Badges").click();
await page.locator("[data-badge]").first().waitFor();
// Start the view at the badge summary card so more shields show.
await page.evaluate(async () => {
  const el = await document.querySelector("ion-content")?.getScrollElement();
  const card = [...document.querySelectorAll("ion-card")].find((x) =>
    /\d+ of \d+ earned/.test(x.textContent ?? ""),
  );
  if (el && card)
    el.scrollTop = Math.max(
      0,
      card.getBoundingClientRect().top + el.scrollTop - 24,
    );
});
await shot("09-badges");

// Light theme.
await seg("Settings").click();
await seg("Light").click();
await page.waitForFunction(() =>
  document.documentElement.classList.contains("theme-light"),
);
await tab("Today").click();
await toTop();
await shot("08-today-light");

console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
