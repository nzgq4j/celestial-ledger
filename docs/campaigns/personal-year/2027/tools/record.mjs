// Records the real screen footage for the three 2027 Personal Year video scripts (videos.md).
// Same setup as capture.mjs: the demo build (vite preview on :4173), the fictional sample profile
// (born 28 July 1991, Personal Year 1 in 2027), demo Atlas+ in the browser's storage, the clock at
// 5 January 2027, and campaign counter requests blocked so recording adds nothing to the counts.
// The website calculator clip uses the same local build (/personal-year-calculator.html): the live
// site's bot protection challenges automated browsers, and this tool does not work around it.
// Each tap shows a small gold ring. The story card is fetched from the live site.
//
// Frames come from the browser's own screencast (Chrome DevTools Protocol) at 1080 x 1920
// (360 x 640 CSS px at DPR 3), with their timestamps, and ffmpeg turns them into 30 fps H.264 MP4
// files. Output: <out>/*.mp4 and the story card for Personal Year 1 as a PNG.
//
// Usage: node docs/campaigns/personal-year/2027/tools/record.mjs <out>
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const APP = fileURLToPath(
  new URL("../../../../../celestial-atlas/", import.meta.url),
);
const require = createRequire(`${APP}package.json`);
const { chromium } = require("playwright");

const out = path.resolve(process.argv[2] ?? "footage");
const SITE = "https://www.celestialatlas.app";
const CALCULATOR = "http://localhost:4173/personal-year-calculator.html";
const BASE = "http://localhost:4173/m/";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const errors = [];
// A phone-sized context with the fixed clock, the counter blocked and the tap ring.
async function newPhone() {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 640 },
    deviceScaleFactor: 3,
    timezoneId: "Europe/Paris",
    locale: "en-US",
    hasTouch: false,
  });
  // A gold ring where each tap lands, so viewers can follow the action.
  await ctx.addInitScript(() => {
    document.addEventListener(
      "pointerdown",
      (e) => {
        const r = document.createElement("div");
        r.setAttribute("aria-hidden", "true");
        r.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;border:2px solid #e3c27e;background:rgba(227,194,126,.22);pointer-events:none;z-index:2147483647;transition:transform .45s ease-out,opacity .45s ease-out`;
        document.documentElement.appendChild(r);
        requestAnimationFrame(() => {
          r.style.transform = "scale(1.6)";
          r.style.opacity = "0";
        });
        setTimeout(() => r.remove(), 600);
      },
      true,
    );
  });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date("2027-01-05T09:30:00+01:00"));
  await p.route("**/api/campaign/count", (r) =>
    r.fulfill({ status: 204, body: "" }),
  );
  p.on("pageerror", (e) => errors.push(String(e)));
  return { ctx, page: p };
}
let { ctx, page } = await newPhone();
const wait = (ms) => page.waitForTimeout(ms);

// --- Recording: screencast frames with timestamps, then ffmpeg. ---
let frames = null;
let cdp;
async function attach() {
  cdp = await ctx.newCDPSession(page);
  const session = cdp;
  session.on("Page.screencastFrame", async (f) => {
    if (frames)
      frames.push({
        data: f.data,
        ts: f.metadata.timestamp ?? Date.now() / 1000,
      });
    await session
      .send("Page.screencastFrameAck", { sessionId: f.sessionId })
      .catch(() => {});
  });
}
await attach();
// Scroll with small mouse-wheel steps, as a person would, over the middle of the screen.
async function glide(dy, steps = 18) {
  await page.mouse.move(180, 380);
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, dy / steps);
    await wait(30);
  }
}
async function record(name, fn, tailMs = 1500) {
  frames = [];
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 92,
    maxWidth: 1080,
    maxHeight: 1920,
    everyNthFrame: 1,
  });
  await wait(300);
  await fn();
  await wait(tailMs);
  await cdp.send("Page.stopScreencast");
  const list = frames;
  frames = null;
  const end = Date.now() / 1000;
  const dir = fs.mkdtempSync(path.join(out, `.${name}-`));
  const lines = [];
  list.forEach((f, i) => {
    const file = path.join(dir, `${String(i).padStart(5, "0")}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, "base64"));
    const next = i + 1 < list.length ? list[i + 1].ts : end;
    lines.push(
      `file '${file}'`,
      `duration ${Math.max(0.001, next - f.ts).toFixed(4)}`,
    );
  });
  lines.push(lines[lines.length - 2]); // the concat demuxer needs the last file twice
  fs.writeFileSync(path.join(dir, "list.txt"), lines.join("\n"));
  const mp4 = path.join(out, `${name}.mp4`);
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    path.join(dir, "list.txt"),
    "-vf",
    "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x0a1128,fps=30,format=yuv420p",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "20",
    "-movflags",
    "+faststart",
    "-an",
    mp4,
  ]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`${name}.mp4  ${list.length} frames`);
}

// --- App helpers (as in capture.mjs). ---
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
    await wait(700);
  }
}
async function open(p) {
  await page.goto(BASE + p);
  await page.locator("ion-tab-bar").waitFor({ timeout: 15000 });
  await wait(3500);
  await closeSheets();
}
// Scroll the visible page (or sheet) so the element sits `offset` px below the top.
const scrollTo = (selector, offset = 16, smooth = false, inModal = false) =>
  page.evaluate(
    async ([sel, off, sm, modal]) => {
      const scope = modal
        ? document.querySelector("ion-modal.show-modal")
        : document;
      const c = [...scope.querySelectorAll("ion-content")].find(
        (x) => x.offsetParent !== null || modal,
      );
      const el = await c?.getScrollElement();
      const target = [...document.querySelectorAll(sel)].find(
        (x) => x.offsetParent !== null,
      );
      if (el && target)
        el.scrollTo({
          top: Math.max(
            0,
            target.getBoundingClientRect().top + el.scrollTop - off,
          ),
          behavior: sm ? "smooth" : "auto",
        });
    },
    [selector, offset, smooth, inModal],
  );
const scrollBy = (dy, inModal = false) =>
  page.evaluate(
    async ([d, modal]) => {
      const scope = modal
        ? document.querySelector("ion-modal.show-modal")
        : document;
      const c = [...scope.querySelectorAll("ion-content")].find(
        (x) => x.offsetParent !== null || modal,
      );
      const el = await c?.getScrollElement();
      el?.scrollBy({ top: d, behavior: "smooth" });
    },
    [dy, inModal],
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
  localStorage.clear();
  localStorage.setItem("CapacitorStorage.atlas_profile", JSON.stringify(p));
  localStorage.setItem("CapacitorStorage.atlas_premium", "true");
  localStorage.setItem("CapacitorStorage.atlas_theme", JSON.stringify("dark"));
}, profile);

const CARD = '[data-campaign="personal_year_2027"]';

// Video 2, clip 1: Today with the 2027 Personal Year card (scroll down to it, then hold).
await open("today");
await page.locator(CARD).waitFor();
await record("v2-01-today-card", async () => {
  await wait(1200);
  const box = await page.locator(CARD).boundingBox();
  await glide((box?.y ?? 0) - 120);
  await wait(4000);
});

// Video 2, clip 2: tap "Write my 2027 reflection"; the sheet opens; look down the questions.
await record("v2-02-open-reflection", async () => {
  await wait(800);
  await page
    .locator(CARD)
    .getByRole("button", { name: "Write my 2027 reflection" })
    .click();
  await wait(2500);
  await scrollBy(260, true);
  await wait(2200);
  await scrollBy(-260, true);
  await wait(1800);
});

// Video 2, clip 3: typing short answers.
const answers = page.locator("ion-modal ion-textarea textarea");
await record("v2-03-typing", async () => {
  await wait(600);
  await answers.nth(0).click();
  await page.keyboard.type("Sign up for the spring drawing course.", {
    delay: 75,
  });
  await wait(900);
  await answers.nth(1).click();
  await page.keyboard.type(
    "Why I keep putting my own projects after everyone else's.",
    { delay: 65 },
  );
  await wait(1200);
});

// Video 2, clip 4: save, then the entry "My 2027 reflection" in the journal.
await page
  .locator("ion-modal")
  .getByRole("button", { name: "Save to journal" })
  .click();
await wait(1500);
await closeSheets();
await open("journal");
await page.getByText("My 2027 reflection").first().waitFor();
// Open the entry before recording and bring its title to the top: the journal page is too short
// to scroll while the entry is closed, and the script shows the saved entry itself.
await wait(500);
await page.getByText("My 2027 reflection").first().click();
await wait(1500);
{
  const box = await page.getByText("My 2027 reflection").first().boundingBox();
  await scrollBy((box?.y ?? 0) - 110);
  await wait(1500);
}
await record(
  "v2-04-journal-entry",
  async () => {
    await wait(4500);
  },
  2000,
);

// Video 3, clip 1: the card's "Open 2027 in the Energy Calendar" button, then January 2027.
await open("today");
await page.locator(CARD).waitFor();
await scrollTo(CARD, 40);
await record("v3-01-open-calendar", async () => {
  await wait(1500);
  await page
    .locator(CARD)
    .getByRole("button", { name: "Open 2027 in the Energy Calendar" })
    .click();
  await wait(3500);
  await wait(1200);
  await scrollTo(
    'section[aria-label="Energy Calendar"] [role="group"]',
    150,
    true,
  );
  await wait(4000);
});

// Video 3, clip 2: tap one day (January 5); its reading opens.
await record("v3-02-open-day", async () => {
  await wait(1000);
  await page
    .locator('section[aria-label="Energy Calendar"] button')
    .filter({ hasText: "January 5:" })
    .first()
    .click();
  await wait(3000);
  await scrollBy(300, true);
  await wait(3000);
});

// Video 1: the website calculator (local build of the same page), July 28, with the result appearing.
// A fresh browser with nothing saved, so the form starts empty (the app's saved profile would
// otherwise fill it in on this origin).
await ctx.close();
({ ctx, page } = await newPhone());
await attach();
await page.goto(CALCULATOR, { waitUntil: "networkidle" });
await page.evaluate(() => {
  const f = document.querySelector("#py-month")?.closest("form");
  if (f) window.scrollTo(0, f.getBoundingClientRect().top + scrollY - 90);
});
await record("v1-calculator", async () => {
  await wait(1200);
  await page.selectOption("#py-month", "7");
  await wait(900);
  await page
    .locator('#py-day option[value="28"]')
    .waitFor({ state: "attached" });
  await page.selectOption("#py-day", "28");
  await wait(900);
  await page.click("form button[type=submit]");
  await page.locator("#py-result-heading").waitFor();
  await wait(600);
  await page.evaluate(() => {
    const r = document.querySelector(".py-result");
    if (r)
      window.scrollTo({
        top: r.getBoundingClientRect().top + scrollY - 70,
        behavior: "smooth",
      });
  });
  await wait(3500);
  await page.evaluate(() => window.scrollBy({ top: 420, behavior: "smooth" }));
  await wait(2500);
});

// Video 1: the story card for Personal Year 1 (a still, 1080 x 1920).
const card = await fetch(
  `${SITE}/api/og/personal-year?year=2027&n=1&format=story`,
);
if (!card.ok) throw new Error(`story card: HTTP ${card.status}`);
fs.writeFileSync(
  path.join(out, "v1-card-personal-year-1-story.png"),
  Buffer.from(await card.arrayBuffer()),
);

await browser.close();
if (errors.length) console.error("page errors:", errors);
console.log("done:", out);
