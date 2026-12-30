// Records the app for "Ask it a better question": Tarot, Daily Draw, The Hermit, the saved
// reading and its note. Serve the app's demo build first (in celestial-atlas:
// `npx vite preview --port 4173`), then: node capture-better-questions.mjs <app dir> <out dir>
// The script's example card is The Hermit, so the draw is steered to it; everything else is
// the app as it runs. Writes app.mp4 (1080 x 1920) and steps.json (seconds of each step).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [APP, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const { chromium } = createRequire(`${APP}/package.json`)("playwright");
const frames = path.join(OUT, "frames");
fs.mkdirSync(frames, { recursive: true });
const NOTE = "I asked: what do I need to figure out before I answer them?";

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 432, height: 768 },
  deviceScaleFactor: 2.5,
  hasTouch: true,
  isMobile: true,
  locale: "en-US",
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
await page.goto("http://localhost:4173/m/tarot");
await page.waitForTimeout(3000);
if (process.env.PROBE) {
  await page.screenshot({ path: `${OUT}/probe.png` });
  console.log(
    page.url(),
    (await page.locator("body").innerText()).slice(0, 500),
  );
  await browser.close();
  process.exit();
}

const cdp = await ctx.newCDPSession(page);
const shots = [];
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  const file = `${String(shots.length).padStart(5, "0")}.jpg`;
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

step("decks");
await wait(1500);
step("deck");
await page.getByText("Traditional", { exact: true }).last().click();
await wait(2500);
// Index 9 of the 78 cards is The Hermit; the second number keeps it upright.
await page.evaluate(() => {
  let i = 0;
  Math.random = () => (i++ % 2 ? 0.9 : 9.5 / 78);
});
step("draw");
await page.getByText("Daily Draw", { exact: true }).first().click();
await page.getByText("The Hermit").first().waitFor({ timeout: 8000 });
step("card");
await wait(2500);
await glide("What It Means");
step("meaning");
await wait(3000);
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
await page.keyboard.type(NOTE, { delay: 55 });
step("typed");
await wait(800);
await page.getByText("Save note").first().click();
step("saved");
await wait(2500);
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
