// Static public pages for the website: the home page, privacy policy and terms.
//
// The website is a single-page app that opens with a splash screen. Google's
// OAuth brand verification, search engines and people following a link to the
// policies need pages that show their content straight away, without signing
// in and without running the app. This plugin writes three standalone HTML
// files that load no app code:
//   home.html    served at /         what Celestial Atlas is, with a link into the app
//   privacy.html served at /privacy  the privacy policy, from the app's strings
//   terms.html   served at /terms    the terms of use, from the app's strings
// The app itself opens at /today. Web builds only; the Android build is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { en } from './src/i18n/strings.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `<style>
:root{color-scheme:light dark}
body{margin:0;background:#f4ede2;color:#1c2340;font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:40px 20px 56px}
h1{font:600 38px/1.15 "Cormorant Garamond",Georgia,serif;margin:0 0 10px}
h2{font:600 23px/1.3 "Cormorant Garamond",Georgia,serif;margin:30px 0 6px}
a{color:#7a5410}ul{padding-left:22px}li{margin:4px 0}
.kicker{letter-spacing:.2em;text-transform:uppercase;font-size:13px;color:#7a5410;margin:0 0 8px}
.small{font-size:14px;opacity:.8}
.button{display:inline-block;margin:18px 0 6px;padding:12px 22px;border-radius:999px;background:#1c2340;color:#f4ede2;text-decoration:none;font-weight:600}
nav{display:flex;flex-wrap:wrap;gap:18px;margin:36px 0 0;padding-top:18px;border-top:1px solid rgba(28,35,64,.2)}
@media (prefers-color-scheme:dark){body{background:#0a1128;color:#e8e4d8}a,.kicker{color:#d9b871}.button{background:#d9b871;color:#0a1128}nav{border-color:rgba(232,228,216,.2)}}
</style>`;

const NAV = `<nav aria-label="Site">
<a href="/">Home</a><a href="/today">Open the app</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="mailto:support@celestialatlas.app">support@celestialatlas.app</a>
</nav>`;

function page(title: string, description: string, body: string, head = ''): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="website" />
${head}${STYLE}
</head>
<body>
<main>
${body}
${NAV}
</main>
</body>
</html>
`;
}

// Someone who already has a chart on this browser goes straight to the app.
// The app stores it under Capacitor Preferences' web prefix.
const RETURNING = `<script>
try{if(localStorage.getItem('CapacitorStorage.atlas_profile'))location.replace('/today'+location.search+location.hash)}catch(e){}
</script>
`;

/** The home page: what Celestial Atlas is, readable without signing in. */
export function homeHtml(): string {
  return page(
    'Celestial Atlas — astrology, numerology and tarot app',
    'Celestial Atlas is an astrology, numerology and tarot app with daily horoscopes, natal charts, numerology and tarot card meanings.',
    `<p class="kicker">Astrology · Numerology · Tarot</p>
<h1>Celestial Atlas</h1>
<p>Celestial Atlas is an astrology, numerology and tarot app. It shows daily horoscopes, astrology (natal) charts, numerology numbers and tarot card meanings, written in plain language. It is available on the web at www.celestialatlas.app and as an Android app.</p>
<a class="button" href="/today">Open Celestial Atlas</a>
<h2>What the app does</h2>
<ul>
<li><strong>Horoscopes:</strong> a daily horoscope for each of the twelve zodiac signs.</li>
<li><strong>Astrology chart:</strong> the zodiac positions of the Sun, Moon and planets for a date, time and place, calculated on the device, with short explanations.</li>
<li><strong>Numerology:</strong> core numbers calculated from a name and a date.</li>
<li><strong>Tarot:</strong> card draws with the traditional meaning of each card, and a notebook for your own notes.</li>
<li><strong>Atlas+:</strong> an optional yearly subscription (US$6.99 a year, with a 3-day free trial) that adds the remaining planets, monthly forecasts and more saved charts.</li>
</ul>
<p>The app can be used without an account. Its content is text, with fixed illustrations of the tarot cards and charts. It does not generate images.</p>
<h2>How Celestial Atlas uses Google</h2>
<ul>
<li><strong>Google Sign-In:</strong> optional sign-in to a Celestial Atlas account, using the basic profile scopes (name and email address). This lets a user keep their saved charts and notes on more than one device.</li>
<li><strong>Google Play Billing:</strong> the Atlas+ subscription in the Android app.</li>
<li><strong>Firebase Cloud Messaging:</strong> the daily horoscope notification, if the user turns it on.</li>
</ul>
<p>Celestial Atlas does not use Google APIs for AI image generation or for any other kind of generated media. See the <a href="/privacy">privacy policy</a> for how account information is handled.</p>
<h2>About</h2>
<p>Astrology, numerology and tarot are presented as traditions for reflection and entertainment, not as scientific prediction or professional advice.</p>
<p class="small">Contact: <a href="mailto:support@celestialatlas.app">support@celestialatlas.app</a></p>`,
    RETURNING,
  );
}

/** A policy page from the app's English strings. */
export function legalHtml(kind: 'privacy' | 'terms'): string {
  const doc = en.legal[kind];
  const sections = doc.sections
    .map((s) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>`)
    .join('\n');
  return page(
    `${doc.title} — Celestial Atlas`,
    `${doc.title} for Celestial Atlas, the astrology, numerology and tarot app.`,
    `<p class="kicker">${esc(en.legal.kicker)}</p>
<h1>${esc(doc.title)}</h1>
<p class="small">${esc(doc.updated)}</p>
${sections}`,
  );
}

export function prerender(): Plugin {
  let outDir = '';
  let enabled = true;
  return {
    name: 'celestial-public-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      enabled = config.mode !== 'android';
    },
    // Written after the bundle: Vite drops HTML files emitted as assets.
    closeBundle() {
      if (!enabled) return;
      fs.writeFileSync(path.join(outDir, 'home.html'), homeHtml());
      fs.writeFileSync(path.join(outDir, 'privacy.html'), legalHtml('privacy'));
      fs.writeFileSync(path.join(outDir, 'terms.html'), legalHtml('terms'));
    },
  };
}
