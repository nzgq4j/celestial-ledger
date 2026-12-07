// Readable HTML for the website's home, privacy and terms pages.
//
// The website is a single-page app, so without this every address returns an
// empty shell until JavaScript runs. Google's OAuth brand verification (and
// search engines) read the page without running it. This plugin writes the
// same visible content into the HTML: the home page describes the app, and
// privacy.html / terms.html hold the policies from the app's own strings.
// The app replaces this content when it starts, so visitors see the same text
// in both cases. Web builds only; the Android build is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { en } from './src/i18n/strings.ts';

const START = '<!--prerender-->';
const END = '<!--/prerender-->';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `<style>
.pre{max-width:720px;margin:0 auto;padding:32px 20px 48px;color:#e8e4d8;background:#0a1128;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.pre h1{font:600 34px/1.2 Georgia,serif;margin:0 0 8px}.pre h2{font:600 21px/1.3 Georgia,serif;margin:28px 0 6px}
.pre a{color:#d9b871}.pre ul{padding-left:20px}.pre nav{display:flex;flex-wrap:wrap;gap:16px;margin:28px 0 0}
.pre .small{opacity:.8;font-size:14px}
</style>`;

const FOOTER = `<nav aria-label="Site">
<a href="/">Home</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="mailto:support@celestialatlas.app">support@celestialatlas.app</a>
</nav>`;

/** The home page: what Celestial Atlas is, readable without signing in. */
export function landingHtml(): string {
  return `<main class="pre">
<h1>Celestial Atlas</h1>
<p>Your birth chart, your numbers and the tarot, read together in plain language. Celestial Atlas is an app for personal reflection, available on the web at www.celestialatlas.app and for Android.</p>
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
<p>Astrology, numerology and tarot are presented as symbolic traditions for reflection. They are not scientifically validated prediction, and the app does not give medical, legal, financial or crisis advice. Celestial Atlas does not create, edit or generate images of people, and it does not use Google APIs to generate any images or other content. The app is for adults aged 18 and over.</p>
<p class="small">Questions: <a href="mailto:support@celestialatlas.app">support@celestialatlas.app</a></p>
${FOOTER}
</main>`;
}

/** A policy page from the app's English strings. */
export function legalHtml(kind: 'privacy' | 'terms'): string {
  const doc = en.legal[kind];
  const sections = doc.sections
    .map((s) => `<section><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></section>`)
    .join('\n');
  return `<main class="pre">
<p class="small">${esc(en.legal.kicker)}</p>
<h1>${esc(doc.title)}</h1>
<p class="small">${esc(doc.updated)}</p>
${sections}
${FOOTER}
</main>`;
}

const block = (body: string) => `${START}${STYLE}${body}${END}`;

/** Puts the readable content inside #root of an app HTML page. */
export function withContent(html: string, body: string): string {
  if (html.includes(START)) {
    const a = html.indexOf(START);
    const b = html.indexOf(END) + END.length;
    return html.slice(0, a) + block(body) + html.slice(b);
  }
  if (!html.includes('<div id="root"></div>')) throw new Error('prerender: #root not found');
  return html.replace('<div id="root"></div>', `<div id="root">${block(body)}</div>`);
}

function retitle(html: string, title: string, description: string): string {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />`);
}

export function prerender(): Plugin {
  let outDir = '';
  let enabled = true;
  return {
    name: 'celestial-prerender',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      enabled = config.mode !== 'android';
    },
    transformIndexHtml(html) {
      return enabled ? withContent(html, landingHtml()) : html;
    },
    closeBundle() {
      if (!enabled) return;
      const index = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      for (const kind of ['privacy', 'terms'] as const) {
        const doc = en.legal[kind];
        const page = retitle(
          withContent(index, legalHtml(kind)),
          `${doc.title} — Celestial Atlas`,
          `${doc.title} for Celestial Atlas, the astrology, numerology and tarot app.`,
        );
        fs.writeFileSync(path.join(outDir, `${kind}.html`), page);
      }
    },
  };
}
