// Records Ask the Atlas for Daisy's video, one frame at a time on a stopped clock, so the live drawing
// stays smooth however slow the computer is. Serve the app's demo build first (in celestial-atlas:
// `npx vite preview --port 4173`), then:
//   node capture-ask.mjs <app dir> <out dir> <tarot | idle | door | trust | friend | sound>
// Run at most two at a time: the live drawing is heavy without a graphics card.
// Writes tarot.png, or one of the clips idle, door, trust and friend (1080 x 1920, 30 fps): the globe
// at rest, then three questions. The answers are steered to the ones the script uses; everything
// else is the app as it runs. ask.wav is the app's own sound for one question (celestial-atlas/src/ask/sound.ts).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const [APP, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const { chromium } = createRequire(`${APP}/package.json`)("playwright");
const FPS = 30;
const URL_ = "http://localhost:4173/m/";
const browser = await chromium.launch({
  args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});
const open = async (at) => {
  const ctx = await browser.newContext({
    viewport: { width: 432, height: 768 },
    deviceScaleFactor: 2.5,
    hasTouch: true,
    isMobile: true,
    locale: "en-US",
  });
  await ctx.addInitScript(() => {
    // the app keeps hold of Math.random when the screen opens, so it is replaced before that
    const real = Math.random;
    Math.random = () => window.steer ?? real();
    const set = (k, v) =>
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
  });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(URL_ + at);
  return page;
};
const ready = async (page) => {
  await page
    .getByTestId("ask-globe")
    .locator("canvas")
    .first()
    .waitFor({ timeout: 30000 });
  await page.waitForTimeout(2500);
  // phones that send motion readings get the line about shaking
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceMotionEvent("devicemotion", {
        accelerationIncludingGravity: { x: 0, y: 0, z: 9.8 },
      }),
    ),
  );
  await page.waitForTimeout(300);
  await page.clock.pauseAt(
    new Date((await page.evaluate(() => Date.now())) + 2000),
  );
};
// answer: its place among the twenty, from 0
const ask = async (page, answer) => {
  await page.evaluate((n) => {
    window.steer = (n + 0.5) / 20;
    document.querySelector('[data-testid="ask-globe"]').click();
    window.steer = undefined;
  }, answer);
};
const clip = async (page, name, seconds) => {
  const dir = path.join(OUT, `.${name}`);
  fs.mkdirSync(dir, { recursive: true });
  for (let n = 0; n < Math.round(seconds * FPS); n++) {
    await page.clock.runFor(n % 3 ? 33 : 34);
    await page.screenshot({
      path: path.join(dir, `${String(n).padStart(4, "0")}.jpg`),
      type: "jpeg",
      quality: 94,
    });
  }
  execFileSync("ffmpeg", [
    ...["-y", "-v", "error", "-framerate", String(FPS)],
    ...["-i", path.join(dir, "%04d.jpg"), "-c:v", "libx264", "-crf", "17"],
    ...["-pix_fmt", "yuv420p", path.join(OUT, `${name}.mp4`)],
  ]);
  fs.rmSync(dir, { recursive: true });
  const said = await page
    .getByTestId("ask-answer")
    .textContent()
    .catch(() => "");
  console.log(name, said);
};

const PARTS = {
  async tarot() {
    const page = await open("tarot");
    await page.getByTestId("ask-card").waitFor({ timeout: 30000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(OUT, "tarot.png") });
  },
  async idle() {
    const page = await open("ask?lang=en");
    await ready(page);
    await clip(page, "idle", 5.5);
  },
  // "A door is opening", "Your stars are smiling", "Talk it over with a friend"
  ...Object.fromEntries(
    [
      ["door", 7, 6],
      ["trust", 6, 3.8],
      ["friend", 19, 3.8],
    ].map(([name, n, seconds]) => [
      name,
      async () => {
        const page = await open("ask?lang=en");
        await ready(page);
        await ask(page, n);
        await clip(page, name, seconds);
      },
    ]),
  ),
  sound,
};
await PARTS[process.argv[4]]();
await browser.close();

// The sound, rendered by the browser from the app's own source.
async function sound() {
  const ts = createRequire(`${APP}/package.json`)("typescript");
  const code = ts
    .transpileModule(
      fs
        .readFileSync(path.join(APP, "src/ask/sound.ts"), "utf8")
        .replace(/^import .*$/m, "const REVEAL = 2.9;"),
      { compilerOptions: { module: "ESNext", target: "ES2022" } },
    )
    .outputText.replace(/^export /gm, "");
  const page = await browser.newPage();
  await page.addScriptTag({ content: code });
  const pcm = await page.evaluate(async () => {
    const ac = new OfflineAudioContext(1, 48000 * 5.2, 48000);
    const level = ac.createGain();
    level.gain.value = 0.8;
    level.connect(ac.destination);
    globalThis.score(ac, level, 0);
    const b = new Uint8Array(
      (await ac.startRendering()).getChannelData(0).buffer,
    );
    let s = "";
    for (let i = 0; i < b.length; i += 8192)
      s += String.fromCharCode(...b.subarray(i, i + 8192));
    return btoa(s);
  });
  fs.writeFileSync(path.join(OUT, "ask.f32"), Buffer.from(pcm, "base64"));
  execFileSync("ffmpeg", [
    ...["-y", "-v", "error", "-f", "f32le", "-ar", "48000", "-ac", "1"],
    ...["-i", path.join(OUT, "ask.f32"), path.join(OUT, "ask.wav")],
  ]);
  fs.rmSync(path.join(OUT, "ask.f32"));
}
