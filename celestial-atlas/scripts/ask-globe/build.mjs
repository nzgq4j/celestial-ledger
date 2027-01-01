// Makes share-art/ask/globe.png: the globe of Ask the Atlas with nothing written on its die, for the
// link previews drawn on the server (lib/ask-card.ts writes the answer on it). It also prints the
// letter widths that file uses. The picture comes from the app's own drawing code.
// Usage: npx vite --port 4180 & node scripts/ask-globe/build.mjs
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.goto(`${process.env.BASE_URL || 'http://localhost:4180/'}privacy.html`).catch(() => {});
const out = await page.evaluate(async () => {
  const { createGlobe } = await import('/src/ask/globe.ts');
  await import('/node_modules/@fontsource/cormorant-garamond/600.css');
  document.body.innerHTML = '<div id="b" style="position:relative;width:300px;height:300px"></div>';
  const g = createGlobe(document.getElementById('b'), () => {});
  g.ask('');
  const png = g.picture(820).toDataURL('image/png');
  g.destroy();
  await document.fonts.load("600 100px 'Cormorant Garamond'", 'A');
  const c = document.createElement('canvas').getContext('2d');
  c.font = "600 100px 'Cormorant Garamond'";
  return { png, widths: Object.fromEntries([..."ABCDEFGHIJKLMNOPQRSTUVWXYZŒ’?¿ "].map(l => [l, Math.round(c.measureText(l).width)])), font: document.fonts.check("600 100px 'Cormorant Garamond'") };
});
await sharp(Buffer.from(out.png.split(',')[1], 'base64')).png({ palette: true, quality: 92 }).toFile(new URL('../../share-art/ask/globe.png', import.meta.url).pathname);
console.log(out.font, JSON.stringify(out.widths));
await browser.close();
