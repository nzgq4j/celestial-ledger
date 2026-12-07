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
    'Celestial Atlas — your chart, your numbers, the cards',
    'Your birth chart, your numbers and the tarot, read together in plain language. Astrology for personal reflection.',
    `<p class="kicker">Tarot · Numbers · Stars</p>
<h1>Celestial Atlas</h1>
<p>Your birth chart, your numbers and the tarot, read together in plain language. Celestial Atlas is an app for personal reflection, available on the web at www.celestialatlas.app and for Android.</p>
<a class="button" href="/today">Open Celestial Atlas</a>
<h2>Purpose</h2>
<p>Celestial Atlas is an astrology, numerology and tarot app. It calculates a person's birth chart and core numbers from the birth details they enter, shows daily horoscopes and tarot card meanings, and lets them keep a private journal. Its purpose is personal reflection and entertainment. It works with text and fixed illustrations only.</p>
<h2>Google APIs and prohibited uses</h2>
<p>Celestial Atlas uses Google APIs only for these purposes:</p>
<ul>
<li><strong>Google Sign-In (OAuth):</strong> to let a person sign in to their own Celestial Atlas account. It receives only their name, email address and profile picture.</li>
<li><strong>Google Play Billing:</strong> to sell the optional Atlas+ subscription in the Android app.</li>
<li><strong>Firebase Cloud Messaging:</strong> to deliver the daily notifications a person turns on.</li>
</ul>
<p><strong>Celestial Atlas does not use Google APIs, or any other service, to create AI-generated non-consensual intimate imagery (NCII).</strong> The app does not generate, edit or alter images or videos of any kind, has no image or video upload feature, does not process photos of people, and does not use artificial intelligence to generate images. It does not create sexual or intimate content of any kind. The only pictures in the app are its own fixed tarot card and chart illustrations.</p>
<h2>What the app does</h2>
<ul>
<li><strong>Birth chart:</strong> your Sun, Moon and rising sign, calculated on your device from your birth date, time and place, with plain-language readings.</li>
<li><strong>Today and horoscopes:</strong> a daily insight for your chart and horoscopes for every sign.</li>
<li><strong>Numerology:</strong> your core numbers from your full birth name and birth date.</li>
<li><strong>Tarot:</strong> card draws with the meaning of each card, and a private journal for your notes.</li>
<li><strong>Atlas+:</strong> an optional yearly membership (US$6.99 a year, with a 3-day free trial) that adds the full birth chart from Mercury to Pluto, monthly forecasts with key dates, the Atlas Report, and up to 8 saved charts.</li>
</ul>
<p>You can use the app without an account. Everything is saved on your device unless you choose to sign in.</p>
<h2>Accounts and Google sign-in</h2>
<p>Signing in is optional and lets you keep your chart, saved charts and journal on all your devices. You can sign in with an email address and password, or with Google. Celestial Atlas uses Google only to sign you in: it receives your name, email address and profile picture, and nothing else. It does not access Gmail, Contacts, Drive or any other Google data. See the <a href="/privacy">privacy policy</a> for details.</p>
<h2>What Celestial Atlas is not</h2>
<p>Astrology, numerology and tarot are presented as symbolic traditions for reflection. They are not scientifically validated prediction, and the app does not give medical, legal, financial or crisis advice. The app is for adults aged 18 and over.</p>
<p class="small">Questions: <a href="mailto:support@celestialatlas.app">support@celestialatlas.app</a></p>`,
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
