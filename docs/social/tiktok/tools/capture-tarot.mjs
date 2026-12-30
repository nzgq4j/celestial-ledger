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
  "someone-else": {
    index: 2,
    reversed: true,
    love: true,
    plus: true,
    spread: "Love Reading",
  },
  // Card of the Day follows the date; on this one the sample member's card is The Magician.
  "no-question": { index: null, today: "2027-04-14T08:10:00Z" },
  // Atlas+. Three cards, each index counted in the cards still left: The Chariot, Four and Page of Wands.
  "three-cards": {
    index: 7,
    more: [24, 30],
    plus: true,
    spread: "Past, Present, Future",
    note: "My version: pushed hard, got to celebrate, now I'm a beginner again.",
  },
  // The entry is saved in the app first, with the browser's clock 31 days back.
  "a-month-later": {
    index: 18,
    past: true,
    note: "I already know I want to move. I just don't want to pack.",
  },
  "do-something": {
    index: 30,
    reversed: true,
    intention: "Close the laptop at six",
  },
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
if (plan.today || plan.past)
  await ctx.addInitScript((at) => {
    const Real = Date;
    const shift = at
      ? new Real(at).getTime() - Real.now()
      : localStorage.getItem("now")
        ? 0
        : -31 * 86_400_000;
    window.Date = class extends Real {
      constructor(...a) {
        a.length ? super(...a) : super(Real.now() + shift);
      }
      static now() {
        return Real.now() + shift;
      }
    };
  }, plan.today);
if (plan.plus)
  await ctx.addInitScript(() => {
    localStorage.setItem("CapacitorStorage.atlas_premium", "true");
    // The demo build labels its pretend plan "Cancel trial"; members see "Manage".
    new MutationObserver(() => {
      const walk = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode())
        if (n.nodeValue.trim() === "Cancel trial") n.nodeValue = "Manage";
    }).observe(document, { childList: true, subtree: true });
  });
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

// Per card, the first number picks it and the second turns it upright or reversed.
const steer = () =>
  page.evaluate(
    ([picks, reversed]) => {
      let i = 0;
      const queue = picks.flatMap((n, k) => [
        (n + 0.5) / (78 - k),
        reversed ? 0.1 : 0.9,
      ]);
      const chance = Math.random;
      Math.random = () => queue[i++] ?? chance();
    },
    [[plan.index, ...(plan.more ?? [])], plan.reversed],
  );
if (plan.past) {
  await page.getByText("Traditional", { exact: true }).last().click();
  await page.waitForTimeout(800);
  await steer();
  await page.getByText("Daily Draw", { exact: true }).first().click();
  await page.locator(".journal-button").first().click({ timeout: 8000 });
  await page.locator(".journal-saved").first().click();
  await page.getByText("Add a note").first().click();
  await page.locator("[data-note-editor] textarea").first().fill(plan.note);
  await page.getByText("Save note").first().click();
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    localStorage.setItem("now", "1");
    localStorage.removeItem("CapacitorStorage.atlas_moon");
    localStorage.removeItem("CapacitorStorage.atlas_badges");
  });
  await page.goto("http://localhost:4173/m/tarot");
  await page.waitForTimeout(3000);
  // The first reopening earns Second Look, and the app then closes the entry by itself (an app bug),
  // so that tap happens before the recording starts.
  await page.locator("ion-tab-button").last().click();
  await page.waitForTimeout(1500);
  await page.locator("ion-accordion[data-entry] ion-item").first().click();
  await page.getByText("Badge earned: Second Look").first().waitFor();
  await page.waitForTimeout(1000);
  await page.goto("http://localhost:4173/m/tarot");
  await page.waitForTimeout(3000);
}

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
process.on("uncaughtException", async (e) => {
  console.error(e.message);
  await page.screenshot({ path: path.join(OUT, "error.png") });
  process.exit(1);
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
      const hit = [...c.querySelectorAll("h2,h3,ion-button,div,p,label,span")]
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
} else if (plan.past) {
  step("start");
  await wait(1200);
  step("more");
  await page.locator("ion-tab-button").last().click();
  await wait(2500);
  step("open");
  await page.locator("ion-accordion[data-entry] ion-item").first().click();
  await page.getByText(plan.note).first().waitFor({ timeout: 5000 });
  await wait(4500);
  await glide(plan.note, 420);
  step("note");
  await wait(5000);
  step("badges");
  await page.mouse.move(216, 500);
  await page.mouse.wheel(0, -3000);
  await wait(500);
  await page.getByText("Journal", { exact: true }).last().click();
  await wait(900);
  await page.getByText("Badges", { exact: true }).last().click();
  await wait(1200);
  await glide("Second Look", 380);
  step("badge");
  await wait(3500);
} else {
  step("decks");
  await wait(1500);
  step("deck");
  await page.getByText("Traditional", { exact: true }).last().click();
  await wait(plan.pause ?? 2500);
  if (plan.index !== null) await steer();
  step("draw");
  await page
    .getByText(plan.spread ?? "Daily Draw", { exact: true })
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
  if (plan.more) {
    await page.mouse.move(216, 400);
    for (let i = 0; i < 28; i++) {
      await page.mouse.wheel(0, 10);
      await wait(30);
    }
    step("rest");
    await wait(3500);
  }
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
    if (plan.more) {
      await glide("Reading It Together");
      step("together");
      await wait(5000);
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
  } else if (plan.intention) {
    await glide("What It Means");
    step("meaning");
    await wait(3500);
    step("set");
    await page.getByText("Set an intention").last().click();
    const sheet = page.locator("ion-modal.energy-sheet").last();
    await sheet.locator("textarea").first().waitFor();
    await wait(1200);
    await sheet.locator("textarea").first().click();
    await page.keyboard.type(plan.intention, { delay: 70 });
    step("typed");
    await wait(1200);
    await glide("For how long", 260);
    step("duration");
    await wait(2500);
    const save = sheet.getByRole("button", { name: "Set intention" });
    await save.scrollIntoViewIfNeeded();
    await wait(800);
    await save.click();
    step("saved");
    await wait(1800);
    await page.locator("ion-tab-button").first().click();
    await wait(1200);
    await glide("Your Intentions", 150);
    step("today");
    await wait(4000);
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
