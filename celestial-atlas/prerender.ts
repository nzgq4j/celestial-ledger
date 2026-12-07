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
header{display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin:0 0 28px}header .brand{font:600 22px/1 "Cormorant Garamond",Georgia,serif;margin-right:auto;text-decoration:none;color:inherit}
h3{font:600 19px/1.3 "Cormorant Garamond",Georgia,serif;margin:20px 0 4px}
.table{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;margin:10px 0}th,td{border:1px solid rgba(28,35,64,.25);padding:8px;text-align:left;vertical-align:top}
footer{margin-top:20px;font-size:14px;opacity:.85}
@media (prefers-color-scheme:dark){body{background:#0a1128;color:#e8e4d8}a,.kicker{color:#d9b871}.button{background:#d9b871;color:#0a1128}nav{border-color:rgba(232,228,216,.2)}th,td{border-color:rgba(232,228,216,.25)}}
</style>`;

const OPERATOR = 'Crucible Insight LLC';
const PRIVACY_EMAIL = 'admin@crucibleinsight.com';
const ADDRESS = '15990 S. Rancho Sahuarita Blvd, Sahuarita, AZ 85629, USA';

const NAV = `<nav aria-label="Site">
<a href="/">Home</a><a href="/today">Open the app</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="mailto:${PRIVACY_EMAIL}">Contact</a>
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
<header><a class="brand" href="/">Celestial Atlas</a><a href="/#features">Features</a><a href="/#pricing">Pricing</a><a href="/today">Open the app</a></header>
${body}
${NAV}
<footer>Celestial Atlas is operated by ${OPERATOR}.</footer>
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
    'Celestial Atlas — Astrology, Numerology & Tarot',
    'Celestial Atlas is an astrology, numerology and tarot app: daily horoscopes, astrology charts, numerology and tarot readings in plain language.',
    `<p class="kicker">Astrology · Numerology · Tarot</p>
<h1>Celestial Atlas</h1>
<p><strong>Your chart, your numbers and the tarot, in one app.</strong> Celestial Atlas is an astrology, numerology and tarot app. It shows daily horoscopes, astrology charts, numerology and tarot readings, written in plain language for personal reflection.</p>
<p><a class="button" href="/today">Open the app</a></p>
<p class="small">Free to use in your browser at www.celestialatlas.app. The Android app is coming to Google Play.</p>
<h2 id="features">Features</h2>
<h3>Today</h3>
<p>A daily reading for your sign and chart.</p>
<h3>Stars</h3>
<p>Horoscopes for all twelve zodiac signs, the Moon phase and the sky right now, and your astrology chart: the positions of the Sun, Moon and planets for your date, time and place of birth, calculated on your device and explained in plain language. If you don't know your time of birth, the app leaves out the parts that depend on it.</p>
<h3>Numbers</h3>
<p>Your numerology profile: your Life Path, Expression, Soul Urge, Personality and Personal Year numbers, calculated from your name and date of birth, with what each number traditionally means.</p>
<h3>Tarot</h3>
<p>Choose from five illustrated decks of 78 cards, draw anything from a single card to a full spread, and read what each card means, upright or reversed.</p>
<h3>Journal</h3>
<p>Save any horoscope, number, card or reading you want to keep to your private journal.</p>
<h3>Accounts</h3>
<p>Celestial Atlas works without an account. If you want your chart and journal on more than one device, you can create an account with an email address and password, or sign in with Google.</p>
<h2 id="pricing">Free to use. Atlas+ when you want more.</h2>
<p><strong>Free:</strong> daily readings, horoscopes for every sign, your Sun, Moon and rising sign, your numerology profile, tarot readings and a journal.</p>
<p><strong>Atlas+ (US$6.99 a year, with a 3-day free trial):</strong> your full chart from Mercury to Pluto, monthly forecasts with key dates for every sign, and up to 8 saved charts for family and friends. Cancel any time.</p>
<h2>Speaks your language</h2>
<p>Celestial Atlas is available in English, Spanish, French and German.</p>
<h2>About Celestial Atlas</h2>
<p>Astrology, numerology and tarot are presented as symbolic traditions for reflection and entertainment. They are not scientific prediction and are not medical, legal, financial or other professional advice. Read our <a href="/privacy">privacy policy</a> and <a href="/terms">terms of use</a>, or contact us at <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>.</p>`,
    RETURNING,
  );
}

const row = (cells: string[]) => `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;

/** The full privacy policy (English). The app shows a shorter, translated summary. */
export function privacyHtml(): string {
  const rows = [
    ['Email address', 'You create an account with an email address and password, or with Google. Passwords are stored only as a secure hash by our sign-in provider; we cannot see them', 'To sign you in and send account emails (confirmation and password reset)', 'Until you delete your account'],
    ['Google profile: name, email address and profile picture link', 'You choose "Continue with Google"', 'To sign you in; your Google name is shown as your account name', 'Until you delete your account. Google never shares your password with us'],
    ['Birth details: name used for numerology, date, time (or "time unknown"), birthplace (city, region, country, coordinates, time zone) and the calculated chart', 'You save your chart, or another saved chart, while signed in', 'To show your chart, numbers and readings on every device where you sign in', 'One year after you last save it, unless you save it again, or until you delete it or your account'],
    ['Journal entries (readings you save)', 'You save a reading to your journal while signed in', 'To keep your saved readings on every device where you sign in', 'One year after you last save each entry, or until you delete it or your account'],
    ['Plan and subscription status, renewal date, and the customer, subscription or purchase identifiers from Stripe or Google Play', 'You start a trial or subscription to Atlas+', 'To provide Atlas+ and keep it in sync with your purchase', 'Until you delete your account (Stripe and Google Play keep their own payment records as tax law requires)'],
    ['Notification address for your device, its language, and the text of your next two weeks of daily readings (written on your device)', 'You turn on notifications', 'To deliver your daily reading at the time you chose', 'Each message is deleted once sent; the device address is deleted when you turn notifications off, or after 60 days without use'],
    ['Technical logs: IP address, browser or device type, the address requested, time', 'Whenever you use Celestial Atlas', 'To run the service securely and fix problems', 'Kept by our hosting and database providers for a limited period (typically days to a few weeks)'],
  ].map(row).join('\n');
  return page(
    'Privacy policy — Celestial Atlas',
    'How Celestial Atlas collects, uses, stores and protects personal data, including data received from Google.',
    `<h1>Privacy policy</h1>
<p class="small">Last updated: 7 December 2026</p>
<h2>The short version</h2>
<ul>
<li>You can use Celestial Atlas without an account. Your chart, readings and journal are then stored only on your device.</li>
<li>Charts, numbers and tarot draws are calculated on your device.</li>
<li>If you create an account, we store your email address, your saved charts, your journal and your membership status, so they are available on your other devices.</li>
<li>If you sign in with Google, we receive only your name, email address and profile picture link.</li>
<li>No ads, no advertising or analytics trackers, and we do not sell or share personal data.</li>
</ul>
<h2>1. Who we are</h2>
<p>Celestial Atlas — the website www.celestialatlas.app, the web app and the Celestial Atlas app for Android — is operated by ${OPERATOR}, an Arizona limited liability company ("we", "us"). We are responsible for the personal data described here. Questions and requests: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>, or by post to ${ADDRESS}.</p>
<h2>2. What we collect and why</h2>
<div class="table"><table>
<thead><tr><th>Data</th><th>When</th><th>Why</th><th>How long</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
<h3>Google user data</h3>
<p>Celestial Atlas requests only the basic Google sign-in permissions (openid, email and profile). We use the name, email address and profile picture link that Google shares only to create your account, sign you in and show who is signed in. We do not request access to Gmail, Contacts, Drive, Calendar or any other Google data. We do not sell Google user data, use it for advertising, share it with anyone except the service providers listed below that run the service for us, or use it to develop, improve or train artificial-intelligence or machine-learning models. Our use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements. Deleting your account deletes this data.</p>
<h3>Payments</h3>
<p>On the website, payments are handled by Stripe; in the Android app, by Google Play. They process your payment details under their own privacy policies. We never receive your card details, only whether your subscription is active, its renewal date and the identifiers needed to keep it in sync.</p>
<h3>Birth details</h3>
<p>Birth details are used only to calculate and show charts and readings. They are never placed in web addresses, analytics or logs, never added to a mailing list, and never shared.</p>
<h3>Legal bases (EEA and UK)</h3>
<p>We process account, saved-chart, journal and subscription data to provide the service you asked for (contract); notifications on the basis of your consent, which you can withdraw at any time by turning them off; and technical logs for our legitimate interest in running a secure, reliable service.</p>
<h2>3. Stored on your device</h2>
<p>Celestial Atlas keeps your chart details, saved charts, journal, language, appearance and notification settings, and, when signed in, your sign-in session in your browser's or phone's local storage, so it works without an account. These stay on your device; we use no advertising or analytics cookies. Account › Settings › Reset erases them, as does clearing the site's data in your browser or uninstalling the app.</p>
<h2>4. Service providers</h2>
<p>We use these companies to run Celestial Atlas. They process data only on our instructions or, where stated, as independent controllers under their own policies.</p>
<ul>
<li><strong>Vercel Inc.</strong> (USA) — hosts the website, the web app and our server functions.</li>
<li><strong>Supabase Inc.</strong> — database and sign-in (servers in London, United Kingdom).</li>
<li><strong>Resend</strong> — sends account emails such as confirmation and password reset.</li>
<li><strong>Stripe</strong> — website payments (independent controller for payment data).</li>
<li><strong>Google</strong> — sign-in with Google (if you choose it), Google Play billing and Firebase Cloud Messaging in the Android app, and notification delivery in Chrome and other browsers that use Google's push service.</li>
<li><strong>Apple</strong> and <strong>Mozilla</strong> — notification delivery in Safari and Firefox, if you turn notifications on there. The push service receives the encrypted message and your device's notification address.</li>
</ul>
<p>Place names come from GeoNames data built into the app; place search runs on your device and sends nothing to us.</p>
<h2>5. International transfers</h2>
<p>Our providers are based in, or store data in, the United States and the United Kingdom. Where the law requires, transfers rely on appropriate safeguards such as the European Commission's Standard Contractual Clauses, the UK International Data Transfer Addendum or the EU–US Data Privacy Framework.</p>
<h2>6. Sharing</h2>
<p>We do not sell personal data and do not share it for advertising. We share it only with the providers above, when the law requires it, or with a successor if Celestial Atlas is sold or merged (and then under this policy).</p>
<h2>7. Your rights</h2>
<p>Depending on where you live, you can ask to access, correct, export or delete your personal data, to restrict or object to its use, and to withdraw consent. You can edit or delete your charts and journal entries, and delete your account, yourself in the app. For anything else, email <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>; we answer within 30 days. You may also complain to your local data protection authority. Residents of California: we do not sell or share personal information as defined by the CCPA.</p>
<h2>8. Deleting your account</h2>
<ol>
<li>Open Celestial Atlas and sign in, then go to Account › Settings.</li>
<li>If you have an Atlas+ subscription that will renew, cancel it first: on Android in Google Play › Payments &amp; subscriptions; for a website subscription, under Membership in Account › Settings.</li>
<li>Choose Delete account and confirm.</li>
</ol>
<p>This immediately deletes your account, email address, saved charts, journal entries, membership record and notification devices. Stripe and Google Play keep their own payment records as tax law requires, and minimal transaction records may be kept where the law requires it. Cannot sign in? Email <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a> from your account's address and we will delete it within 30 days. Uninstalling the app does not delete your account.</p>
<h2>9. Children</h2>
<p>Celestial Atlas is intended for people aged 18 and over, and we do not knowingly collect personal data from children. If you believe a child has created an account, contact us and we will delete it.</p>
<h2>10. Security</h2>
<p>All traffic is encrypted (HTTPS), and our providers encrypt stored data. Database access is restricted so each account can read and change only its own data, secret keys are kept on the server, and we collect as little as we can.</p>
<h2>11. Not advice</h2>
<p>Astrology, numerology and tarot are presented as symbolic traditions for reflection. Celestial Atlas does not provide scientific prediction or medical, legal, financial or crisis advice.</p>
<h2>12. Changes</h2>
<p>We will update the date at the top when this policy changes, and tell signed-in users in the app or by email before material changes take effect.</p>
<h2>13. Contact</h2>
<p>${OPERATOR}<br />${ADDRESS}<br /><a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a><br />www.celestialatlas.app</p>`,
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
      fs.writeFileSync(path.join(outDir, 'privacy.html'), privacyHtml());
      fs.writeFileSync(path.join(outDir, 'terms.html'), legalHtml('terms'));
    },
  };
}
