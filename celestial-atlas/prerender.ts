// Static public pages for the website: home, support, privacy policy and terms.
//
// The website is a single-page app that opens with a splash screen. Google's
// OAuth brand verification, search engines and people following a link to the
// policies need pages that show their content straight away, without signing
// in and without running the app. This plugin writes standalone HTML files
// that load no app code:
//   home.html    served at /         what Celestial Atlas is, with a link into the app
//   support.html served at /support  questions and answers, billing and contact
//   privacy.html served at /privacy  the full privacy policy
//   terms.html   served at /terms    the terms of use, from the app's strings
// The app itself lives under /m and opens at /m/today. Web builds only; the
// Android build is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { en } from './src/i18n/strings.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `<style>
@font-face{font-family:"Cormorant Garamond";font-weight:600;font-style:normal;font-display:swap;src:url(/site/fonts/cormorant-garamond-600.woff2) format("woff2")}
@font-face{font-family:"Cormorant Garamond";font-weight:500;font-style:italic;font-display:swap;src:url(/site/fonts/cormorant-garamond-500-italic.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:400;font-display:swap;src:url(/site/fonts/work-sans-400.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:500;font-display:swap;src:url(/site/fonts/work-sans-500.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:600;font-display:swap;src:url(/site/fonts/work-sans-600.woff2) format("woff2")}
:root{color-scheme:dark;--bg:#0a1128;--card:#111c3d;--chip:#16234a;--gold:#c9a35a;--gold-bright:#e3c27e;--ink:#efe6d2;--body:#d3d7e3;--muted:#aeb6cc;--line:rgb(201 163 90/.22);--line-strong:rgb(201 163 90/.45);--display:"Cormorant Garamond",Georgia,serif;--ui:"Work Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;background:var(--bg) radial-gradient(1200px 700px at 78% -10%,#16245a 0,rgb(10 17 40/0) 65%) no-repeat;color:var(--body);font:16px/1.65 var(--ui)}
a{color:var(--gold-bright)}a:hover{color:#f3dca6}
img{max-width:100%;display:block}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
.site-header{position:sticky;top:0;z-index:10;background:rgb(10 17 40/.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.site-header .wrap{display:flex;align-items:center;gap:28px;height:68px}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font:600 23px/1 var(--display);margin-right:auto}
.brand img{width:32px;height:32px;border-radius:8px}
.site-nav{display:flex;gap:24px}
.site-nav a{color:var(--muted);text-decoration:none;font-size:15px}.site-nav a:hover{color:var(--ink)}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font:600 15px/1 var(--ui);text-decoration:none;border:1px solid transparent;white-space:nowrap}
.btn-gold{background:var(--gold);color:#0a1128}.btn-gold:hover{background:var(--gold-bright);color:#0a1128}
.btn-line{border-color:var(--line-strong);color:var(--ink)}.btn-line:hover{border-color:var(--gold);color:var(--ink)}
.btn-sm{padding:9px 18px;font-size:14px}
h1,h2,h3{color:var(--ink);font-family:var(--display);font-weight:600}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center;padding:72px 0 64px}
.pill{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border:1px solid var(--line-strong);border-radius:999px;color:var(--gold-bright);font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.hero h1{font-size:clamp(52px,8vw,88px);line-height:1;margin:22px 0 14px;letter-spacing:-.01em}
.tagline{font:500 italic clamp(24px,3vw,32px)/1.25 var(--display);color:var(--gold-bright);margin:0 0 18px}
.lead{font-size:18px;color:var(--body);max-width:560px;margin:0 0 28px}
.actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.note{font-size:14px;color:var(--muted);margin:16px 0 0}
.phone{justify-self:center;width:min(320px,100%);border-radius:36px;padding:10px;background:#050a18;border:1px solid var(--line-strong);box-shadow:0 0 0 1px rgb(0 0 0/.4),0 30px 80px rgb(0 0 0/.55),0 0 90px rgb(227 194 126/.12)}
.phone img{border-radius:27px;width:100%;height:auto}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:24px}
.card h3{font-size:25px;line-height:1.15;margin:16px 0 8px}
.card p{margin:0;color:var(--muted);font-size:15px}
.icon{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:rgb(201 163 90/.12);border:1px solid var(--line);color:var(--gold-bright)}
.icon svg{width:24px;height:24px}
section.block{padding:88px 0 0}
.block>h2,.section-head h2{font-size:clamp(36px,5vw,50px);line-height:1.05;margin:0 0 10px}
.section-head p{margin:0 0 30px;color:var(--muted);font-size:17px}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.mini{background:rgb(17 28 61/.7);border:1px solid var(--line);border-radius:12px;padding:20px}
.mini .num{font:600 13px/1 var(--ui);letter-spacing:.14em;color:var(--gold)}
.mini h3{font-size:22px;line-height:1.15;margin:12px 0 6px}
.mini p{margin:0;font-size:14px;color:var(--muted)}
.plans{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.plan{border:1px solid var(--line);border-radius:18px;padding:30px;background:var(--card);display:flex;flex-direction:column}
.plan-plus{background:linear-gradient(160deg,#1d2c5e 0,#111c3d 70%);border-color:var(--gold);box-shadow:0 0 60px rgb(227 194 126/.1)}
.plan .label{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-bright);margin:0}
.price{font:600 56px/1 var(--display);color:var(--ink);margin:10px 0 4px}.price small{font:400 16px var(--ui);color:var(--muted)}
.plan .sub{margin:0 0 18px;color:var(--muted);font-size:14px}
.ticks{list-style:none;padding:0;margin:0 0 26px;flex:1}
.ticks li{position:relative;padding-left:28px;margin:10px 0}
.ticks li:before{content:"";position:absolute;left:2px;top:7px;width:12px;height:6px;border-left:2px solid var(--gold-bright);border-bottom:2px solid var(--gold-bright);transform:rotate(-45deg)}
.plan .btn{justify-content:center}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chip{padding:9px 18px;border-radius:999px;background:var(--chip);border:1px solid var(--line);color:var(--ink);font-size:15px;text-decoration:none;transition:background .15s,border-color .15s,color .15s}
.chip:hover,.chip:focus-visible{background:var(--gold);border-color:var(--gold);color:#0a1128}
.about{max-width:760px;color:var(--muted)}
.site-footer{margin-top:96px;border-top:1px solid var(--line);background:rgb(5 10 24/.6)}
.site-footer .wrap{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding-top:32px;padding-bottom:40px}
.site-footer .fine{flex:1;min-width:260px;margin:0;font-size:13px;color:var(--muted)}
.site-footer nav{display:flex;flex-wrap:wrap;gap:18px;font-size:14px}
.site-footer nav a{text-decoration:none}
.doc{max-width:760px;padding:56px 24px 0;margin:0 auto}
.doc h1{font-size:clamp(40px,6vw,56px);line-height:1.05;margin:0 0 12px}
.doc h2{font-size:28px;line-height:1.2;margin:40px 0 8px}
.doc h3{font-size:22px;line-height:1.25;margin:26px 0 4px}
.doc ul,.doc ol{padding-left:22px}.doc li{margin:4px 0}
.kicker{letter-spacing:.2em;text-transform:uppercase;font-size:13px;color:var(--gold-bright);margin:0 0 8px}
.small{font-size:14px;color:var(--muted)}
.table{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px;margin:10px 0}th,td{border:1px solid var(--line);padding:9px;text-align:left;vertical-align:top}th{color:var(--ink);background:var(--card)}
@media (max-width:980px){.cards,.grid4{grid-template-columns:repeat(2,1fr)}.hero{grid-template-columns:1fr;padding-top:48px}.phone{width:min(300px,100%)}}
@media (max-width:640px){.wrap{padding:0 16px}.site-nav{display:none}.cards,.grid4,.plans{grid-template-columns:1fr}.brand{font-size:20px}section.block{padding-top:64px}.doc{padding:40px 16px 0}}
</style>`;

const OPERATOR = 'Crucible Insight LLC';
const PRIVACY_EMAIL = 'admin@crucibleinsight.com';
const ADDRESS = '15990 S. Rancho Sahuarita Blvd, Sahuarita, AZ 85629, USA';
/** The app's languages, linked from the home page (the app reads ?lang=). */
const LANGUAGES = [
  ['en', 'English'],
  ['es', 'Español'],
  ['fr', 'Français'],
  ['de', 'Deutsch'],
] as const;
/** Where the app opens on the website. */
const APP = '/m/today';

const FOOTER_LINKS = `<nav aria-label="Site">
<a href="/">Home</a><a href="${APP}">Open the app</a><a href="/support">Support</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/support#contact">Contact</a>
</nav>`;

/**
 * The shared page shell. `wide` pages (the home page) lay out their own
 * sections; other pages are a single readable column.
 */
function page(title: string, description: string, body: string, head = '', wide = false): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="theme-color" content="#0a1128" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preload" href="/site/fonts/cormorant-garamond-600.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/site/fonts/work-sans-400.woff2" as="font" type="font/woff2" crossorigin />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="website" />
${head}${STYLE}
</head>
<body>
<header class="site-header"><div class="wrap">
<a class="brand" href="/"><img src="/icon-192.png" alt="" width="32" height="32" />Celestial Atlas</a>
<nav class="site-nav" aria-label="Sections"><a href="/#features">Features</a><a href="/#pricing">Pricing</a><a href="/support">Support</a></nav>
<a class="btn btn-gold btn-sm" href="${APP}">Open the app</a>
</div></header>
<main${wide ? '' : ' class="doc"'}>
${body}
</main>
<footer class="site-footer"><div class="wrap">
<p class="fine"><strong>Celestial Atlas</strong> is operated by ${OPERATOR}. Astrology, numerology and tarot are presented as symbolic traditions for reflection and entertainment, not scientific prediction or professional advice. Birthplaces from GeoNames (CC BY 4.0).</p>
${FOOTER_LINKS}
</div></footer>
</body>
</html>
`;
}


const svg = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  today: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  stars: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>'),
  numbers: svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2M16 15v3"/>'),
  tarot: svg('<rect x="6" y="4" width="12" height="17" rx="1.5"/><path d="M8 2h10a2 2 0 0 1 2 2v13"/><path d="M12 9l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>'),
};

const card = (icon: string, title: string, text: string) =>
  `<div class="card"><div class="icon">${icon}</div><h3>${title}</h3><p>${text}</p></div>`;
const mini = (n: number, title: string, text: string) =>
  `<div class="mini"><span class="num">${String(n).padStart(2, '0')}</span><h3>${title}</h3><p>${text}</p></div>`;

/** The home page: what Celestial Atlas is, readable without signing in. */
export function homeHtml(): string {
  const inside = [
    ['Your daily reading', 'A reading for your sign and chart every day, with the Moon tonight.'],
    ['Twelve horoscopes', 'Daily horoscopes for every zodiac sign. Atlas+ adds monthly forecasts with key dates.'],
    ['Your astrology chart', 'The Sun, Moon and planets for your date, time and place of birth, explained in plain language.'],
    ['The sky right now', 'The Moon phase and where the planets are today.'],
    ['Your numerology', 'Life Path, Expression, Soul Urge, Personality and Personal Year numbers from your name and birth date.'],
    ['Five tarot decks', 'Illustrated 78-card decks, from a single card to a full spread, upright or reversed.'],
    ['A private journal', 'Save any horoscope, number, card or reading you want to keep.'],
    ['On every device', 'Optional account with email or Google sign-in keeps your chart and journal in sync.'],
  ];
  return page(
    'Celestial Atlas — Astrology, Numerology & Tarot',
    'Celestial Atlas is an astrology, numerology and tarot app: daily horoscopes, astrology charts, numerology and tarot readings in plain language.',
    `<div class="wrap">
<section class="hero">
<div>
<span class="pill">Astrology · Numerology · Tarot</span>
<h1>Celestial Atlas</h1>
<p class="tagline">Your chart, your numbers and the tarot, in one app.</p>
<p class="lead">Celestial Atlas is an astrology, numerology and tarot app. It shows daily horoscopes, astrology charts, numerology and tarot readings, written in plain language for personal reflection.</p>
<div class="actions"><a class="btn btn-gold" href="${APP}">Open the app</a><a class="btn btn-line" href="#pricing">See pricing</a></div>
<p class="note">Free on Android from <a href="https://play.google.com/store/apps/details?id=com.celestialatlas.app">Google Play</a> and in your browser at www.celestialatlas.app.</p>
</div>
<div class="phone"><img src="/site/phone-today.webp" width="560" height="980" alt="The Today screen of Celestial Atlas, showing a daily reading with Sun, Moon and rising signs and the Moon tonight." /></div>
</section>

<section id="features" class="cards" aria-label="Features">
${card(ICONS.today, 'Today', 'A daily reading for your sign and chart, with the Moon tonight.')}
${card(ICONS.stars, 'Stars', 'Horoscopes for all twelve signs, the Moon phase, and your astrology chart calculated on your device.')}
${card(ICONS.numbers, 'Numbers', 'Your numerology profile from your name and date of birth, with what each number traditionally means.')}
${card(ICONS.tarot, 'Tarot', 'Five illustrated decks of 78 cards. Draw one card or a full spread and read each meaning.')}
</section>

<section class="block">
<div class="section-head"><h2>Inside the app</h2><p>Everything Celestial Atlas does, in plain language.</p></div>
<div class="grid4">
${inside.map(([t, d], i) => mini(i + 1, t, d)).join('\n')}
</div>
<p class="note">If you don't know your time of birth, the app leaves out the parts of your chart that depend on it. Your chart, journal and badges are kept in your account, on every device you sign in on.</p>
</section>

<section id="pricing" class="block">
<div class="section-head"><h2>Free to use. Atlas+ when you want more.</h2><p>Try Atlas+ free for 3 days.</p></div>
<div class="plans">
<div class="plan">
<p class="label">Free</p>
<p class="price">$0</p>
<p class="sub">Sign in with Google or email</p>
<ul class="ticks"><li>Daily readings</li><li>Daily and weekly horoscopes for every sign</li><li>Your Sun, Moon and rising sign</li><li>Your numerology profile</li><li>A daily tarot card</li><li>A private journal and badges</li></ul>
<a class="btn btn-line" href="${APP}">Open the app</a>
</div>
<div class="plan plan-plus">
<p class="label">Atlas+</p>
<p class="price">US$6.99 <small>/ year</small></p>
<p class="sub">About US$0.58 a month, with a 3-day free trial. Cancel any time.</p>
<ul class="ticks"><li>Everything in Free, plus</li><li>Your full chart, from Mercury to Pluto</li><li>Monthly forecasts with key dates for every sign</li><li>The Atlas Report: chart, numbers and tarot in one reading</li><li>Every tarot deck and spread</li><li>Up to 8 saved charts for family and friends</li></ul>
<a class="btn btn-gold" href="/m/profile">Start 3-day free trial</a>
</div>
</div>
</section>

<section class="block">
<div class="section-head"><h2>Speaks your language</h2><p>Celestial Atlas is available in English, Spanish, French and German. Choose one to open the app in that language.</p></div>
<div class="chips">${LANGUAGES.map(([code, name]) => `<a class="chip" href="${APP}?lang=${code}" lang="${code}" hreflang="${code}">${name}</a>`).join('')}</div>
</section>

<section class="block about">
<h2>About Celestial Atlas</h2>
<p>Astrology, numerology and tarot are presented as symbolic traditions for reflection and entertainment. They are not scientific prediction and are not medical, legal, financial or other professional advice. Read our <a href="/privacy">privacy policy</a> and <a href="/terms">terms of use</a>, see <a href="/support">support</a> for common questions, or contact us at <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>.</p>
</section>
</div>`,
    '',
    true,
  );
}

const qa = (q: string, a: string) => `<h3>${q}</h3>
<p>${a}</p>`;

/** The support page: common questions, billing and how to contact us. */
export function supportHtml(): string {
  return page(
    'Support — Celestial Atlas',
    'Answers to common questions about Celestial Atlas: your account, Atlas+ billing, tarot, badges, sharing, deleting your account and how to contact us.',
    `<h1>Support</h1>
<p>Answers to common questions about Celestial Atlas. If you can't find what you need, <a href="#contact">contact us</a>.</p>
<p><a href="#getting-started">Getting started</a> · <a href="#account">Your account</a> · <a href="#using">Using the app</a> · <a href="#billing">Billing and Atlas+</a> · <a href="#privacy">Privacy and data</a> · <a href="#delete-account">Delete your account</a> · <a href="#contact">Contact</a></p>

<h2 id="getting-started">Getting started</h2>
${qa('Where can I use Celestial Atlas?', `On Android, from <a href="https://play.google.com/store/apps/details?id=com.celestialatlas.app">Google Play</a>, and in any modern browser at <a href="${APP}">www.celestialatlas.app/m</a>. Sign in with the same account on each and your chart, journal and Atlas+ follow you.`)}
${qa('Do I need an account?', `Yes. You sign in with Google or with an email address and password. Your account keeps your birth details, saved charts, journal and badges, so they are there on every device you sign in on.`)}
${qa("What if I don't know my time of birth?", `Choose "Birth time unknown". The app then leaves out your rising sign, houses and anything else that depends on the exact time.`)}
${qa('How do I change my birth details?', `Go to Account › Settings › Birth details, make your changes, and choose Save changes.`)}
${qa('How do I change the language or appearance?', `Go to Account › Settings. Celestial Atlas is available in English, Spanish, French and German, with light, dark and system themes.`)}
${qa('How do I turn daily notifications on or off?', `Go to Account › Settings › Notifications and choose the time you want your daily insight. If notifications are blocked, allow them for Celestial Atlas in your phone or browser settings. On iPhone, first add Celestial Atlas to your Home Screen (Share, then Add to Home Screen) and open it from there.`)}
${qa('Is astrology a prediction?', `No. Astrology, numerology and tarot are presented as symbolic traditions for reflection and entertainment. They are not scientific prediction and are not medical, legal, financial or other professional advice.`)}

<h2 id="account">Your account</h2>
${qa('How do I sign in on another device?', `Open the app on the other device and sign in with the same Google account, or the same email address and password.`)}
${qa('I forgot my password.', `On the sign-in screen, choose Forgot password? and enter your email address. If an account exists for it, we send a link to set a new password. If you signed up with Google, choose Continue with Google instead.`)}
${qa("I didn't receive an email from Celestial Atlas.", `Emails come from no-reply@celestialatlas.app. Check your spam or junk folder, and make sure you entered the right address. If it still hasn't arrived after a few minutes, try again or contact us.`)}
${qa('How do I sign out?', `Go to Account › Settings and choose Sign out. Your birth details and journal stay in your account and are removed from the device.`)}
${qa('What does Reset app &amp; start over do?', `It signs you out and clears Celestial Atlas from this device. It does not delete your account; to do that, see <a href="#delete-account">Delete your account</a>.`)}

<h2 id="using">Using the app</h2>
${qa('Which tarot readings are free?', `The Daily Draw, one card with the Traditional deck, is free. Atlas+ adds every deck and spread: five illustrated decks of 78 cards, and spreads from three cards to the 14-card Life &amp; Love Grand Spread.`)}
${qa('How many birth charts can I keep?', `The free plan keeps your own chart. With Atlas+ you can keep up to 7 more for family and friends, 8 in all. Manage them in Account › Charts.`)}
${qa('What are badges?', `Small marks of time spent with the sky, earned as you use the app: opening it on different days, saving to your journal, drawing tarot cards, and moments such as a new or full Moon. There are no streaks to keep and nothing to lose: once earned, a badge stays. See them in Account › Badges.`)}
${qa('How do I use a special event code?', `Some events give out a code for a secret badge. Go to Account › Badges, choose Enter a code, and type the code exactly as you received it.`)}
${qa('How do I share a reading or a badge?', `Choose the share icon on a horoscope, a number or a tarot reading, or Share in an earned badge's window. Pick a network, copy the link, or save the image card. Shared links show the card as their preview and open straight in the app for anyone who has it installed on Android, or on the website for everyone else.`)}
${qa('A shared link opened in my browser instead of the app.', `Make sure the Celestial Atlas app from Google Play is installed and up to date. On Android, open Settings › Apps › Celestial Atlas › Open by default and check that links to www.celestialatlas.app are allowed.`)}

<h2 id="billing">Billing and Atlas+</h2>
${qa('What does Atlas+ include?', `Monthly forecasts with key dates for every sign; your full birth chart from Mercury to Pluto; the Atlas Report, your chart, numbers and tarot in one reading on life and love; every tarot deck and spread; and up to 8 saved charts.`)}
${qa('How much does it cost?', `Atlas+ costs US$6.99 a year, with a 3-day free trial. It renews automatically each year until you cancel. Google Play may show the price in your local currency.`)}
${qa('Will I be charged for the free trial?', `No. If you cancel before the 3-day trial ends, you are not charged.`)}
${qa('How do I cancel?', `Cancel through the same place you subscribed. In the app, choose the Current plan card at the top of Account, then Manage; it opens the right place for your subscription:</p>
<ul>
<li><strong>Google Play (Android):</strong> or open Google Play, tap your profile picture, then Payments &amp; subscriptions › Subscriptions, choose Celestial Atlas and tap Cancel subscription.</li>
<li><strong>Website (Stripe):</strong> Manage opens Stripe's secure billing page, where you can cancel.</li>
</ul>
<p>When you cancel, Atlas+ stays active until the end of the period you have paid for.`)}
${qa('How do I update my payment method or see my invoices?', `For a website subscription, choose the Current plan card in Account, then Manage. Stripe's secure billing page lets you change your card and download invoices. For Google Play, manage your payment method in Google Play › Payments &amp; subscriptions.`)}
${qa("I subscribed but don't see Atlas+.", `Make sure you are signed in to the same Celestial Atlas account you used to subscribe. On Android, open the Atlas+ screen and choose Restore purchases. If a Google Play payment is pending, Atlas+ starts as soon as Google Play confirms it. If it still doesn't appear, contact us.`)}
${qa('Can I get a refund?', `For a Google Play purchase, request a refund through Google Play; Google's refund policy applies. For a website purchase, <a href="#contact">contact us</a> with the email address on your account.`)}
${qa('Do you see my card details?', `No. Payments are handled by Google Play on Android and by Stripe on the website. We receive only your subscription status, renewal date and the identifiers needed to keep it in sync.`)}

<h2 id="privacy">Privacy and data</h2>
${qa('What do you do with my birth details?', `They are used only to calculate and show your chart and readings. Charts, numbers and tarot draws are calculated on your device, and your birth details are stored with your account so they appear on your other devices. They are never sold, shared or used for advertising, and they are never put in shared links.`)}
${qa('Where can I read the full policy?', `In our <a href="/privacy">privacy policy</a> and <a href="/terms">terms of use</a>.`)}

<h2 id="delete-account">Delete your account</h2>
<p>You can delete your Celestial Atlas account and its data at any time.</p>
<ol>
<li>Open Celestial Atlas on Android or at <a href="${APP}">www.celestialatlas.app/m</a> and sign in.</li>
<li>Go to Account › Settings.</li>
<li>Choose Delete account and confirm.</li>
</ol>
<p>If your Atlas+ subscription is set to renew, cancel it first (see <a href="#billing">How do I cancel?</a>). Uninstalling the app does not delete your account.</p>
<p><strong>What is deleted:</strong> your account, email address, name, birth details, saved charts, journal entries, badges, membership record and notification devices. Deletion is permanent and happens straight away.</p>
<p><strong>What is kept:</strong> Stripe and Google Play keep their own payment records as tax law requires, and minimal transaction records may be kept where the law requires it.</p>
<p>If you can't sign in, email <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a> from the address on your account and we will delete it within 30 days. Full details are in our <a href="/privacy">privacy policy</a>.</p>

<h2 id="contact">Contact</h2>
<p>Email <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>. For questions about your account or a purchase, write from the email address on your Celestial Atlas account so we can find it. Never send us your password or card details.</p>
<p>${OPERATOR}<br />${ADDRESS}</p>`,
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
<li>If you have an Atlas+ subscription that will renew, cancel it first: on Android in Google Play › Payments &amp; subscriptions; for a website subscription, choose the Current plan card at the top of Account, then Manage.</li>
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

const FONTS: Record<string, string> = {
  'cormorant-garamond-600.woff2': '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',
  'cormorant-garamond-500-italic.woff2': '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2',
  'work-sans-400.woff2': '@fontsource/work-sans/files/work-sans-latin-400-normal.woff2',
  'work-sans-500.woff2': '@fontsource/work-sans/files/work-sans-latin-500-normal.woff2',
  'work-sans-600.woff2': '@fontsource/work-sans/files/work-sans-latin-600-normal.woff2',
};

/** Images (celestial-atlas/site) and the fonts the public pages use, into dist/site. */
function copySiteAssets(root: string, outDir: string): void {
  const site = path.join(outDir, 'site');
  fs.mkdirSync(path.join(site, 'fonts'), { recursive: true });
  fs.cpSync(path.join(root, 'site'), site, { recursive: true });
  for (const [name, from] of Object.entries(FONTS))
    fs.copyFileSync(path.join(root, 'node_modules', from), path.join(site, 'fonts', name));
}

export function prerender(): Plugin {
  let root = '';
  let outDir = '';
  let enabled = true;
  return {
    name: 'celestial-public-pages',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      enabled = config.mode !== 'android';
    },
    // Written after the bundle: Vite drops HTML files emitted as assets.
    closeBundle() {
      if (!enabled) return;
      copySiteAssets(root, outDir);
      fs.writeFileSync(path.join(outDir, 'home.html'), homeHtml());
      fs.writeFileSync(path.join(outDir, 'support.html'), supportHtml());
      fs.writeFileSync(path.join(outDir, 'privacy.html'), privacyHtml());
      fs.writeFileSync(path.join(outDir, 'terms.html'), legalHtml('terms'));
    },
  };
}
