// Records the app for Daisy's tarot how-to videos. Serve the app's demo build first (in
// celestial-atlas: `npx vite preview --port 4173`), then:
//   node capture-tarot.mjs <plan> <app dir> <out dir>
// The plans are listed below. Where a script names its card, the draw is steered to that card; everything else is the app
// as it runs. Writes app.mp4 (1080 x 1920) and steps.json (seconds of each step).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PLANS = {
  // index: the card's place among the 78; null leaves the draw to chance.
  "better-questions": {
    index: 9,
    note: "I asked: what do I need to figure out before I answer them?",
  },
  "before-you-tap": { index: null, pause: 6000 },
  "reading-upset": {
    index: 8,
    reversed: true,
    note: "We fought about this weekend. I said more than I meant to.",
  },
  "one-card": {
    index: 68,
    again: true,
    zoom: true,
    note: "Ask Dana to look over the schedule with me.",
  },
  // Atlas+. The first card (You) is steered; the other four are left to chance.
  "someone-else": { index: 2, reversed: true, love: true },
  // Card of the Day follows the date; on this one the sample member's card is The Magician.
  "no-question": { index: null, today: "2027-04-14T08:10:00Z" },
  "makes-no-sense": {
    index: 41,
    zoom: true,
    note: "First thing I noticed: one of them is doing all the giving.",
  },
};
const plan = PLANS[process.argv[2]];
const [APP, OUT] = process.argv.slice(3).map((p) => path.resolve(p));
const { chromium } = createRequire(`${APP}/package.json`)("playwright");
const frames = path.join(OUT, "frames");
fs.mkdirSync(frames, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 432, height: 768 },
  deviceScaleFactor: 2.5,
  hasTouch: true,
  isMobile: true,
  locale: "en-US",
});
if (plan.today)
  await ctx.addInitScript((at) => {
    const Real = Date;
    const shift = new Real(at).getTime() - Real.now();
    window.Date = class extends Real {
      constructor(...a) {
        a.length ? super(...a) : super(Real.now() + shift);
      }
      static now() {
        return Real.now() + shift;
      }
    };
  }, plan.today);
if (plan.love)
  await ctx.addInitScript(() =>
    localStorage.setItem("CapacitorStorage.atlas_premium", "true"),
  );
// The fictional sample member of the store screenshots, on a free account.
await ctx.addInitScript(() => {
  const set = (k, v) =>
    localStorage.getItem(`CapacitorStorage.${k}`) ??
    localStorage.setItem(`CapacitorStorage.${k}`, JSON.stringify(v));
  set("atlas_profile", {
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
  });
  set("atlas_theme", "dark");
  // Already earned, so no badge message covers the screen.
  set("atlas_badges", {
    earned: Object.fromEntries(
      ["first_light", "first_entry", "daily_draw"].map((b) => [
        b,
        "2026-11-20T08:30:00.000Z",
      ]),
    ),
    checkInDays: 3,
    lastCheckIn: new Date().toLocaleDateString("en-CA"),
    majors: [],
    kinds: [],
    events: [],
    seasons: [],
    animals: [],
    cards: [],
    sections: [],
    numbers: [],
    pillars: [],
  });
  set("atlas_moon", {
    nights: 9,
    lastDay: new Date().toLocaleDateString("en-CA"),
    fullUntil: null,
    signs: [4, 10],
    rounds: 0,
    stars: Array(12).fill(0),
    taskWindow: null,
    tasksDone: [],
    tasksOpen: true,
    shown: 7,
  });
});
const page = await ctx.newPage();
await page.goto(`http://localhost:4173/m/${plan.today ? "home" : "tarot"}`);
await page.waitForTimeout(3000);

const cdp = await ctx.newCDPSession(page);
const shots = [];
let count = 0;
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  const file = `${String(count++).padStart(5, "0")}.jpg`;
  fs.writeFileSync(path.join(frames, file), Buffer.from(data, "base64"));
  shots.push({ file, t: metadata.timestamp });
  cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", {
  format: "jpeg",
  quality: 92,
  maxWidth: 1080,
  maxHeight: 1920,
});
const steps = {};
const step = (name) => (steps[name] = Date.now() / 1000);
const wait = (ms) => page.waitForTimeout(ms);
const glide = (text, off = 90) =>
  page.evaluate(
    async ([t, o]) => {
      const c = [...document.querySelectorAll("ion-content")]
        .reverse()
        .find((x) => x.offsetParent !== null);
      const el = await c.getScrollElement();
      const hit = [...c.querySelectorAll("h2,h3,ion-button,div,p")]
        .filter((x) => x.offsetParent && x.textContent.trim().startsWith(t))
        .pop();
      const from = el.scrollTop;
      const to = from + hit.getBoundingClientRect().top - o;
      const t0 = performance.now();
      await new Promise((done) => {
        const go = (now) => {
          const k = Math.min(1, (now - t0) / 1100);
          el.scrollTop = from + (to - from) * (k * k * (3 - 2 * k));
          k < 1 ? requestAnimationFrame(go) : done();
        };
        requestAnimationFrame(go);
      });
    },
    [text, off],
  );

const face = page.locator('button[aria-label^="Enlarge"]').first();
const zoom = async (ms) => {
  step("zoom");
  await face.click();
  await wait(ms);
  step("unzoom");
  await page.keyboard.press("Escape");
  await wait(1200);
};

if (plan.today) {
  // The clip starts below the date, so it stays evergreen.
  await glide("Your Day", 80);
  await wait(600);
  shots.splice(0, shots.length - 1);
  shots[0].t = Date.now() / 1000;
  step("today");
  await wait(2000);
  await glide("Card of the Day", 150);
  step("card");
  console.log(await face.getAttribute("aria-label"));
  await wait(5000);
  await zoom(6000);
  step("save");
  await wait(800);
  await page.getByText("Save to journal").last().click();
  await wait(3000);
} else {
  step("decks");
  await wait(1500);
  step("deck");
  await page.getByText("Traditional", { exact: true }).last().click();
  await wait(plan.pause ?? 2500);
  if (plan.index !== null)
    // The first number picks the card; the second turns it upright or reversed.
    await page.evaluate(
      ([index, reversed]) => {
        let i = 0;
        const chance = Math.random;
        Math.random = () =>
          [(index + 0.5) / 78, reversed ? 0.1 : 0.9][i++] ?? chance();
      },
      [plan.index, plan.reversed],
    );
  step("draw");
  await page
    .getByText(plan.love ? "Love Reading" : "Daily Draw", { exact: true })
    .first()
    .click();
  await face.waitFor({ timeout: 8000 });
  step("card");
  console.log(
    await page
      .locator('button[aria-label^="Enlarge"]')
      .evaluateAll((all) =>
        all.map((b) => b.getAttribute("aria-label")).join(", "),
      ),
  );
  await wait(plan.note ? 2500 : 4000);
  if (plan.note) {
    await glide("What It Means");
    step("meaning");
    await wait(3500);
    if (plan.again) {
      step("again");
      await page.getByText("Draw Again").first().click();
      await page.getByText("A free account has one draw").first().waitFor();
      await glide("A free account has one draw", 300);
      step("limit");
      await wait(3500);
    }
    if (plan.zoom) {
      await glide("Your Reading", 200);
      await wait(500);
      step("zoom");
      await face.click();
      await wait(6000);
      step("unzoom");
      await page.keyboard.press("Escape");
      await wait(1200);
    }
    await glide("Save to journal", 420);
    step("save");
    await wait(900);
    await page.locator(".journal-button").first().click();
    await wait(1400);
    step("open");
    await page.locator(".journal-saved").first().click();
    await wait(2200);
    await page.getByText("Add a note").first().scrollIntoViewIfNeeded();
    step("note");
    await wait(700);
    await page.getByText("Add a note").first().click();
    await wait(700);
    await page.locator("[data-note-editor] textarea").first().click();
    await page.keyboard.type(plan.note, { delay: 55 });
    step("typed");
    await wait(800);
    await page.getByText("Save note").first().click();
    step("saved");
    await wait(2500);
  } else if (plan.love) {
    await zoom(4500);
    await page.mouse.move(216, 400);
    for (let i = 0; i < 28; i++) {
      await page.mouse.wheel(0, 10);
      await wait(30);
    }
    step("rest");
    await wait(3000);
    await glide("What It Means");
    step("meaning");
    await wait(7000);
    await glide("Reading It Together");
    step("together");
    await wait(5000);
  } else {
    await glide("What It Means");
    step("meaning");
    await wait(3500);
  }
}
await cdp.send("Page.stopScreencast");
const end = Date.now() / 1000;
await browser.close();

const t0 = shots[0].t;
fs.writeFileSync(
  path.join(OUT, "list.txt"),
  shots
    .map(
      (s, i) =>
        `file 'frames/${s.file}'\nduration ${Math.max(0.001, (shots[i + 1]?.t ?? end) - s.t).toFixed(4)}`,
    )
    .join("\n") + `\nfile 'frames/${shots.at(-1).file}'\n`,
);
const out = Object.fromEntries(
  Object.entries(steps).map(([k, v]) => [k, +Math.max(0, v - t0).toFixed(2)]),
);
fs.writeFileSync(
  path.join(OUT, "steps.json"),
  JSON.stringify(out, null, 2) + "\n",
);
execFileSync("ffmpeg", [
  ..."-v error -y -f concat -safe 0 -i".split(" "),
  path.join(OUT, "list.txt"),
  ..."-vf fps=30,scale=1080:1920:flags=lanczos -c:v libx264 -crf 18 -preset fast -pix_fmt yuv420p".split(
    " ",
  ),
  path.join(OUT, "app.mp4"),
]);
console.log(shots.length, "frames", out);
