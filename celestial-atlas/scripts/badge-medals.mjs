// Draws the metal badges as PNG files for the website's link previews (/api/og/badge), which are made
// on the server, where the app's WebGL drawing cannot run. Run it again when the medal's look, a badge
// icon or a badge colour changes:
//   npx vite --port 5199 --strictPort        (in one terminal, from celestial-atlas/)
//   node scripts/badge-medals.mjs            (in another)
// Needs Playwright's Chromium and sharp (installed at the repo root).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const sharp = createRequire(path.resolve(import.meta.dirname, '../../package.json'))('sharp');
const out = path.resolve(import.meta.dirname, '../share-art/badges');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(process.argv[2] ?? 'http://localhost:5199/');
const medals = await page.evaluate(async () => {
  const [{ badgeStill }, art, { SHIELD_COLORS }] = await Promise.all(
    ['/src/ui/metalBadge.ts', '/src/ui/shieldArt.ts', '/src/state/badges.ts'].map(f => import(f)),
  );
  // Every starter badge, and every icon and colour an event badge can have.
  const wanted = new Map();
  const add = (icon, color) => wanted.set(art.medalName(icon, color), [icon, color]);
  for (const [id, color] of Object.entries(art.STARTER_COLORS)) add(art.starterIcon(id), color);
  for (const icon of art.EVENT_ICONS) for (const color of SHIELD_COLORS) add(art.eventIcon(icon), color);
  if (wanted.has(undefined)) throw new Error('a badge has no icon');
  const made = [];
  for (const [name, [icon, color]] of wanted) {
    const still = await badgeStill({ icon, color, earned: true }, 371);
    if (!still) throw new Error(`could not draw ${name}`);
    made.push([name, still.toDataURL('image/png').split(',')[1]]);
  }
  return made;
});
await browser.close();
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const [name, data] of medals)
  await sharp(Buffer.from(data, 'base64')).png({ palette: true, quality: 92, effort: 10 }).toFile(path.join(out, `${name}.png`));
console.log(`${medals.length} medals in ${out}`);
