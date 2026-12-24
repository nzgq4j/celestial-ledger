// Static public pages for the website: home, support, privacy policy and terms.
//
// The website is a single-page app that opens with a splash screen. Google's
// OAuth brand verification, search engines and people following a link to the
// policies need pages that show their content straight away, without signing
// in and without running the app. This plugin writes standalone HTML files
// that load no app code:
//   home.html    served at /         what Celestial Atlas is, with a link into the app
//   support.html served at /support  questions and answers, billing and contact
//   intentions.html served at /intentions  what intentions are and how they work, with screenshots
//   privacy.html served at /privacy  the full privacy policy
//   terms.html   served at /terms    the terms of use, from the app's strings
//   personal-year-calculator.html  served at /personal-year-calculator  the Personal Year campaign
//                (personal-year-pages.ts); these pages load one small script, the calculator
// The app itself lives under /m and opens at /m/today. Web builds only; the
// Android build is unchanged.
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { en } from './src/i18n/strings.ts';
import { PILLARS, READING_ROOM_PATH, articlePath, authorRole, pillarById, tagSlug, type ArticleCard } from './src/reading/catalog.ts';
import { SITE, buildReadingRoom, cardOf, readPackages, type Published } from './reading-room.ts';
import { allPersonalYearPages, campaignHomeBlock } from './personal-year-pages.ts';
import { CURRENT_CAMPAIGN, landingPath } from './src/campaigns/personalYear.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `<style>
@font-face{font-family:"Cormorant Garamond";font-weight:600;font-style:normal;font-display:swap;src:url(/site/fonts/cormorant-garamond-600.woff2) format("woff2")}
@font-face{font-family:"Cormorant Garamond";font-weight:500;font-style:italic;font-display:swap;src:url(/site/fonts/cormorant-garamond-500-italic.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:400;font-display:swap;src:url(/site/fonts/work-sans-400.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:500;font-display:swap;src:url(/site/fonts/work-sans-500.woff2) format("woff2")}
@font-face{font-family:"Work Sans";font-weight:600;font-display:swap;src:url(/site/fonts/work-sans-600.woff2) format("woff2")}
:root{color-scheme:dark;--bg:#0f0b2a;--card:#1b1545;--chip:#231b52;--gold:#ffb547;--gold-bright:#ffc966;--ink:#efe6d2;--body:#d3d7e3;--muted:#aeb6cc;--violet:#8b6cff;--violet-bright:#b9a6ff;--teal:#7ce6da;--line:rgb(139 108 255/.28);--line-strong:rgb(139 108 255/.5);--grad:linear-gradient(135deg,#ffd25e 0%,#ff8a2b 100%);--on-grad:#1a1030;--glow:radial-gradient(120% 70% at 50% 0%,rgb(139 108 255/.16),transparent 70%);--shadow:0 18px 40px -24px rgb(139 108 255/.8);--display:"Cormorant Garamond",Georgia,serif;--ui:"Work Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;background:radial-gradient(1200px 700px at 78% -10%,rgb(139 108 255/.3),transparent 65%) no-repeat,radial-gradient(1400px 700px at 20% 100%,rgb(255 138 43/.12),transparent 65%) no-repeat,var(--bg);color:var(--body);font:16px/1.65 var(--ui)}
a{color:var(--gold-bright)}a:hover{color:#ffe0a3}
img{max-width:100%;display:block}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
.site-header{position:sticky;top:0;z-index:10;background:rgb(15 11 42/.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.site-header .wrap{display:flex;align-items:center;gap:28px;height:68px}
.brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font:600 23px/1 var(--display);margin-right:auto}
.brand img{width:32px;height:32px;border-radius:8px}
.site-nav{display:flex;gap:24px}
.site-nav a{color:var(--muted);text-decoration:none;font-size:15px}.site-nav a:hover{color:var(--ink)}
.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font:600 15px/1 var(--ui);text-decoration:none;border:1px solid transparent;white-space:nowrap}
.btn-gold{background:var(--grad);color:var(--on-grad);box-shadow:0 10px 26px -12px rgb(255 138 43/.9)}.btn-gold:hover{filter:brightness(1.06);color:var(--on-grad)}
.btn-line{border-color:var(--line-strong);color:var(--ink);background:rgb(139 108 255/.1)}.btn-line:hover{border-color:var(--violet-bright);color:var(--ink)}
.btn-sm{padding:9px 18px;font-size:14px}
h1,h2,h3{color:var(--ink);font-family:var(--display);font-weight:600}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center;padding:72px 0 64px}
.pill{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border:1px solid var(--line-strong);border-radius:999px;background:rgb(139 108 255/.14);color:var(--gold-bright);font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.hero h1{font-size:clamp(52px,8vw,88px);line-height:1;margin:22px 0 14px;letter-spacing:-.01em}
.tagline{font:500 italic clamp(24px,3vw,32px)/1.25 var(--display);color:var(--gold-bright);margin:0 0 18px}
.lead{font-size:18px;color:var(--body);max-width:560px;margin:0 0 28px}
.actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.note{font-size:14px;color:var(--muted);margin:16px 0 0}
.phone{justify-self:center;width:min(320px,100%);border-radius:36px;padding:10px;background:#0a0720;border:1px solid var(--line-strong);box-shadow:0 0 0 1px rgb(0 0 0/.4),0 30px 80px rgb(0 0 0/.55),0 0 90px rgb(139 108 255/.3)}
.phone img{border-radius:27px;width:100%;height:auto}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.card{background:var(--glow),var(--card);border:1px solid var(--line);border-radius:24px;padding:24px;box-shadow:var(--shadow)}
.card h3{font-size:25px;line-height:1.15;margin:16px 0 8px}
.card p{margin:0;color:var(--muted);font-size:15px}
.icon{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(180deg,rgb(255 181 71/.22),rgb(255 181 71/.06));border:1px solid rgb(255 181 71/.45);color:var(--gold-bright)}
.icon svg{width:24px;height:24px}
section.block{padding:88px 0 0}
.block>h2,.section-head h2{font-size:clamp(36px,5vw,50px);line-height:1.05;margin:0 0 10px}
.section-head p{margin:0 0 30px;color:var(--muted);font-size:17px}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.mini{background:var(--glow),rgb(27 21 69/.8);border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:var(--shadow)}
.mini .num{font:800 13px/1 var(--ui);letter-spacing:.14em;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.mini h3{font-size:22px;line-height:1.15;margin:12px 0 6px}
.mini p{margin:0;font-size:14px;color:var(--muted)}
.plans{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.plan{border:1px solid var(--line);border-radius:24px;padding:30px;background:var(--glow),var(--card);display:flex;flex-direction:column;box-shadow:var(--shadow)}
.plan-plus{background:linear-gradient(135deg,rgb(139 108 255/.3),rgb(255 181 71/.14)),var(--card);border-color:rgb(255 181 71/.6);box-shadow:0 18px 50px -20px rgb(139 108 255/.9)}
.plan .label{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-bright);margin:0}
.price{font:800 52px/1 var(--ui);background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;margin:10px 0 4px;width:fit-content}.price small{font:400 16px var(--ui);color:var(--muted)}
.plan .sub{margin:0 0 18px;color:var(--muted);font-size:14px}
.ticks{list-style:none;padding:0;margin:0 0 26px;flex:1}
.ticks li{position:relative;padding-left:28px;margin:10px 0}
.ticks li:before{content:"";position:absolute;left:2px;top:7px;width:12px;height:6px;border-left:2px solid var(--gold-bright);border-bottom:2px solid var(--gold-bright);transform:rotate(-45deg)}
.plan .btn{justify-content:center}
.chips{display:flex;flex-wrap:wrap;gap:10px}
.chip{padding:9px 18px;border-radius:999px;background:rgb(139 108 255/.14);border:1px solid var(--line);color:var(--ink);font-size:15px;text-decoration:none;transition:background .15s,border-color .15s,color .15s}
.chip:hover,.chip:focus-visible{background:rgb(139 108 255/.3);border-color:var(--violet-bright);color:var(--ink)}
.site-footer{margin-top:96px;border-top:1px solid var(--line);background:rgb(10 7 32/.6)}
.site-footer .wrap{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;padding-top:32px;padding-bottom:40px}
.site-footer nav{display:flex;flex-wrap:wrap;gap:18px;font-size:14px}
.site-footer nav a{text-decoration:none}
.feat{display:grid;grid-template-columns:1fr 300px;gap:56px;align-items:center;padding:72px 0 0}
.feat.flip{grid-template-columns:300px 1fr}.feat.flip .shot{order:-1}
.shot{width:300px;margin:0;justify-self:center}.shot .phone{width:100%}
.feat h2{font-size:clamp(32px,4.4vw,44px);line-height:1.08;margin:0 0 14px}
.feat p{margin:0 0 14px}.feat ul{margin:0 0 14px;padding-left:22px}.feat li{margin:6px 0}
.shot figcaption{font-size:14px;color:var(--muted);text-align:center;margin:14px 8px 0}
.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
@media (max-width:980px){.facts{grid-template-columns:1fr 1fr}}
@media (max-width:760px){.feat,.feat.flip{grid-template-columns:1fr;gap:28px;padding-top:56px}.feat.flip .shot{order:0}.shot{width:min(300px,100%)}.facts{grid-template-columns:1fr}}
.launch{display:grid;grid-template-columns:1fr 1.15fr;gap:40px;align-items:center;border:1px solid rgb(255 181 71/.5);border-radius:28px;padding:36px;background:linear-gradient(135deg,rgb(139 108 255/.24),rgb(255 181 71/.1)),var(--card);box-shadow:var(--shadow)}
.launch h2{font-size:clamp(32px,4.4vw,44px);line-height:1.08;margin:12px 0 14px}.launch p{margin:0 0 14px}
.launch .label{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold-bright);margin:0}
.launch>img{display:block;width:100%;height:auto;border-radius:18px;border:1px solid var(--line)}
@media (max-width:760px){.launch{grid-template-columns:1fr;gap:24px;padding:24px}}
.doc{max-width:760px;padding:56px 24px 0;margin:0 auto}
.doc h1{font-size:clamp(40px,6vw,56px);line-height:1.05;margin:0 0 12px}
.doc h2{font-size:28px;line-height:1.2;margin:40px 0 8px}
.doc h3{font-size:22px;line-height:1.25;margin:26px 0 4px}
.doc ul,.doc ol{padding-left:22px}.doc li{margin:4px 0}
.kicker{letter-spacing:.2em;text-transform:uppercase;font-size:13px;font-weight:700;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;width:fit-content;margin:0 0 8px}
.small{font-size:14px;color:var(--muted)}
.table{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px;margin:10px 0}th,td{border:1px solid var(--line);padding:9px;text-align:left;vertical-align:top}th{color:var(--ink);background:rgb(139 108 255/.14)}
@media (max-width:980px){.cards,.grid4{grid-template-columns:repeat(2,1fr)}.hero{grid-template-columns:1fr;padding-top:48px}.phone{width:min(300px,100%)}}
@media (max-width:640px){.wrap{padding:0 16px}.site-nav{display:none}.cards,.grid4,.plans{grid-template-columns:1fr}.brand{font-size:20px}section.block{padding-top:64px}.doc{padding:40px 16px 0}}
.rr{max-width:1160px;margin:0 auto;padding:56px 24px 0}
.rr h1{font-size:clamp(44px,7vw,68px);line-height:1;margin:0 0 12px}
.rr-intro{max-width:680px;color:var(--muted);font-size:18px;margin:0 0 28px}
.rr-tools{display:flex;flex-direction:column;gap:14px;margin:0 0 8px}
.rr-search{display:flex;flex-direction:column;gap:6px;max-width:520px}
.rr-search label{font-size:14px;color:var(--muted)}
.rr-search input{font:16px var(--ui);color:var(--ink);background:rgb(139 108 255/.12);border:1px solid var(--line-strong);border-radius:999px;padding:12px 18px}
.rr-search input:focus{outline:2px solid var(--gold);outline-offset:2px}
.chips .chip[aria-pressed="true"],.chip.on{background:var(--grad);border-color:transparent;color:var(--on-grad)}
button.chip{font:15px var(--ui);cursor:pointer}
.rr-status{min-height:1.6em;color:var(--muted);font-size:14px;margin:6px 0 0}
.rr-status button{font:inherit;color:var(--gold-bright);background:none;border:0;padding:0;text-decoration:underline;cursor:pointer}
.rr-section{padding:44px 0 0}
.rr-section h2{font-size:clamp(28px,4vw,36px);line-height:1.1;margin:0 0 18px}
.rr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.rr-card{background:var(--glow),var(--card);border:1px solid var(--line);border-radius:24px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow);transition:transform .15s,border-color .15s}.rr-card:hover{transform:translateY(-2px);border-color:var(--line-strong)}
.rr-card img{aspect-ratio:16/9;object-fit:cover;width:100%}
.rr-card .in{padding:20px;display:flex;flex-direction:column;gap:8px;flex:1}
.rr-card h3{font-size:24px;line-height:1.15;margin:0}
.rr-card h3 a{color:var(--ink);text-decoration:none}.rr-card h3 a:hover{color:var(--gold-bright)}
.rr-card p{margin:0;color:var(--muted);font-size:15px}
.rr-meta{font-size:13px;color:var(--muted);letter-spacing:.02em}
.tags,.doc .tags{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0;padding:0;list-style:none}
.tags a{display:inline-block;font-size:13px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:rgb(139 108 255/.12);color:var(--gold-bright);text-decoration:none}
.tags a:hover{border-color:var(--violet-bright)}
.rr-empty{background:var(--glow),var(--card);border:1px solid var(--line);border-radius:24px;padding:28px;color:var(--muted);max-width:680px}
.crumbs{font-size:14px;color:var(--muted);margin:0 0 18px}.crumbs a{text-decoration:none}
.deck{font:500 italic clamp(22px,3vw,28px)/1.3 var(--display);color:var(--gold-bright);margin:0 0 14px}
.article figure{margin:28px 0}.article figure img{border-radius:20px;width:100%;height:auto}
.article figcaption{font-size:14px;color:var(--muted);margin-top:8px}
.article blockquote{margin:22px 0;padding:4px 0 4px 20px;border-left:3px solid;border-image:var(--grad) 1;color:var(--ink);font:500 italic 22px/1.4 var(--display)}
.article code{font-size:.92em;background:var(--chip);padding:1px 5px;border-radius:4px}
.article p,.article li{color:var(--body)}
.toc{background:var(--glow),rgb(27 21 69/.8);border:1px solid var(--line);border-radius:20px;padding:16px 20px;margin:24px 0}
.toc h2{font:600 13px/1 var(--ui);letter-spacing:.14em;text-transform:uppercase;color:var(--gold);margin:0 0 8px}
.toc ol{margin:0}
.article a.xref{text-decoration-style:dotted;text-underline-offset:3px}
.xref-pop{position:absolute;z-index:30;width:min(380px,calc(100vw - 32px));background:var(--glow),var(--card);border:1px solid var(--line-strong);border-top:3px solid var(--gold);border-radius:18px;padding:16px 20px 14px;box-shadow:0 18px 50px rgb(0 0 0/.5);color:var(--body)}
.xref-pop[hidden]{display:none}
.xref-pop .xp-k{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 8px;font:600 12px/1.2 var(--ui);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.xref-pop .xp-chip{padding:4px 8px;border:1px solid var(--line-strong);border-radius:999px;color:var(--gold-bright)}
.xref-pop .xp-t{margin:0 0 6px;font:600 20px/1.25 var(--display);color:var(--ink)}
.xref-pop .xp-s{margin:0 0 10px;font-size:15px;line-height:1.55}
.xref-pop .xp-a{font-weight:600;text-decoration:none}.xref-pop .xp-a:hover{text-decoration:underline}
.cta{margin:44px 0 0;padding:26px;border:1px solid rgb(255 181 71/.5);border-radius:24px;background:linear-gradient(135deg,rgb(139 108 255/.3),rgb(255 181 71/.14)),var(--card);box-shadow:var(--shadow)}
.cta p{margin:0 0 16px;color:var(--ink)}
.related{max-width:1160px;margin:0 auto;padding:56px 24px 0}
.related>h2{font-size:clamp(28px,4vw,36px);line-height:1.1;margin:0 0 18px}
@media (max-width:980px){.rr-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.rr,.related{padding-left:16px;padding-right:16px}.rr{padding-top:40px}.rr-grid{grid-template-columns:1fr}}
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
<a href="/">Home</a><a href="${APP}">Open the app</a><a href="/intentions">Intentions</a><a href="${READING_ROOM_PATH}">Reading Room</a>${CURRENT_CAMPAIGN.published.landing ? `<a href="${landingPath(CURRENT_CAMPAIGN)}">${CURRENT_CAMPAIGN.year} Personal Year</a>` : ''}<a href="/support">Support</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/support#contact">Contact</a>
</nav>`;

/**
 * The shared page shell. `wide` pages (the home page) lay out their own
 * sections; other pages are a single readable column.
 */
interface Social {
  title?: string;
  description?: string;
  type?: 'website' | 'article';
}

function page(title: string, description: string, body: string, head = '', wide = false, social: Social = {}): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="theme-color" content="#0f0b2a" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preload" href="/site/fonts/cormorant-garamond-600.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/site/fonts/work-sans-400.woff2" as="font" type="font/woff2" crossorigin />
<meta property="og:title" content="${esc(social.title ?? title)}" />
<meta property="og:description" content="${esc(social.description ?? description)}" />
<meta property="og:type" content="${social.type ?? 'website'}" />
${head}${STYLE}
</head>
<body>
<header class="site-header"><div class="wrap">
<a class="brand" href="/"><img src="/icon-192.png" alt="" width="32" height="32" />Celestial Atlas</a>
<nav class="site-nav" aria-label="Sections"><a href="/#features">Features</a><a href="/#pricing">Pricing</a><a href="/intentions">Intentions</a><a href="${READING_ROOM_PATH}">Reading Room</a><a href="/support">Support</a></nav>
<a class="btn btn-gold btn-sm" href="${APP}">Open the app</a>
</div></header>
<main${wide ? '' : ' class="doc"'}>
${body}
</main>
<footer class="site-footer"><div class="wrap">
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
// The link from Product Hunt's embed code, shown as the site's own button.
const PRODUCT_HUNT =
  'https://www.producthunt.com/products/celestial-atlas-astrology-and-tarot?embed=true&amp;utm_source=badge-featured&amp;utm_medium=badge&amp;utm_campaign=badge-celestial-atlas-astrology-and-tarot';

export function homeHtml(): string {
  const inside = [
    ['An energy calendar', 'Themes for the day from numerology and from Western and Eastern tradition, for reflection. Atlas+ adds the week, month and year.'],
    ['Twelve horoscopes', 'Daily horoscopes for every zodiac sign. Atlas+ adds weekly forecasts, and monthly forecasts with key dates.'],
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
<div class="phone"><img src="/site/phone-today.webp" width="560" height="980" alt="The Today screen of Celestial Atlas, showing the Numerology, Eastern and Western tiles and the energy calendar for the day." /></div>
</section>

<section id="features" class="cards" aria-label="Features">
${card(ICONS.today, 'Today', 'Your horoscope and card of the day, with numerology, Eastern and Western themes in an energy calendar.')}
${card(ICONS.stars, 'Stars', 'Horoscopes for all twelve signs, the Moon phase, and your astrology chart calculated on your device.')}
${card(ICONS.numbers, 'Numbers', 'Your numerology profile from your name and date of birth, with what each number traditionally means.')}
${card(ICONS.tarot, 'Tarot', 'Five illustrated decks of 78 cards. Draw one card or a full spread and read each meaning.')}
</section>
${campaignHomeBlock(CURRENT_CAMPAIGN)}
<section id="product-hunt" class="block" aria-labelledby="product-hunt-h">
<div class="launch">
<div>
<p class="label">Product Hunt</p>
<h2 id="product-hunt-h">Launching on Product Hunt</h2>
<p>Celestial Atlas launches on Product Hunt on Tuesday, December 22, 2026, at 12:01 AM Pacific time. If you use the app, we would welcome your feedback and questions on the launch page.</p>
<div class="actions"><a class="btn btn-gold" href="${PRODUCT_HUNT}" target="_blank" rel="noopener noreferrer">Celestial Atlas on Product Hunt</a></div>
<p class="note">The launch page opens on launch day.</p>
</div>
<img src="/site/product-hunt-today.webp" width="1270" height="760" loading="lazy" alt="The Celestial Atlas Product Hunt gallery image: the Today screen beside the caption Your day in three traditions." />
</div>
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
<ul class="ticks"><li>Daily readings</li><li>Daily horoscopes for every sign</li><li>The energy calendar for the day</li><li>Your Sun, Moon and rising sign</li><li>Your numerology profile</li><li>A daily tarot card, and one tarot draw every 12 hours</li><li>One intention</li><li>A private journal and badges</li></ul>
<a class="btn btn-line" href="${APP}">Open the app</a>
</div>
<div class="plan plan-plus">
<p class="label">Atlas+</p>
<p class="price">US$6.99 <small>/ year</small></p>
<p class="sub">About US$0.58 a month, with a 3-day free trial. Cancel any time.</p>
<ul class="ticks"><li>Everything in Free, plus</li><li>Your full chart, from Mercury to Pluto</li><li>Weekly and monthly forecasts for every sign, with key dates</li><li>The energy calendar by week, month and year</li><li>The Atlas Report: chart, numbers and tarot in one reading</li><li>Every tarot deck and spread, with 10 draws a day</li><li>Multiple intentions at once</li><li>Up to 8 saved charts for family and friends</li></ul>
<a class="btn btn-gold" href="/m/profile">Start 3-day free trial</a>
</div>
</div>
</section>

<section class="block">
<div class="section-head"><h2>Speaks your language</h2><p>Celestial Atlas is available in English, Spanish, French and German. Choose one to open the app in that language.</p></div>
<div class="chips">${LANGUAGES.map(([code, name]) => `<a class="chip" href="${APP}?lang=${code}" lang="${code}" hreflang="${code}">${name}</a>`).join('')}</div>
</section>
</div>`,
    '',
    true,
  );
}

const shotFig = (src: string, alt: string, caption: string, eager = false) =>
  `<figure class="shot"><div class="phone"><img src="/site/${src}.webp" width="560" height="1212" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} /></div><figcaption>${caption}</figcaption></figure>`;

/** What personal intentions are and how they work, with screenshots from the app. */
export function intentionsHtml(): string {
  const d = en.intentions.durations;
  return page(
    'Intentions — Celestial Atlas',
    'Intentions in Celestial Atlas: set a short intention from any reading, see which readings connect with it, reflect in your journal, and pause, continue, complete or release it.',
    `<div class="wrap">
<section class="hero">
<div>
<span class="pill">Intentions</span>
<h1>Intentions</h1>
<p class="tagline">A short statement of what you want to give your attention to for a while.</p>
<p class="lead">Set an intention from any reading, or on its own, and choose how long it runs. Celestial Atlas shows it on Today, points out readings that share its themes, and keeps a timeline of your reflections. Every account holds one intention, and Atlas+ holds multiple intentions at once.</p>
<div class="actions"><a class="btn btn-gold" href="${APP}">Open the app</a><a class="btn btn-line" href="#how">How it works</a></div>
</div>
${shotFig('intentions-today', 'The Your Intentions section on Today, showing the intention “Say plainly what I need” on day 1 of 31 and a suggested connection with the First Quarter Moon in Aries.', 'Today shows each active intention and how far into its period you are.', true)}
</section>

<section id="how" class="feat">
<div>
<p class="kicker">Step 1</p>
<h2>Set an intention</h2>
<p>Write it in your own words, in up to 200 characters, for example “Say plainly what I need.” If you start from a reading, the app notes which one and preselects the themes Celestial Atlas associates with that reading. You can change them.</p>
<p>Choose up to five of fifteen themes, such as Communication, Boundaries or Renewal. Themes are how the app recognizes readings that connect with your intention. Then choose how long it runs:</p>
<ul>
<li>“${d.new_moon}”, “${d.full_moon}” or “${d.lunar_cycle}”: periods calculated from the Moon’s actual position</li>
<li>“${d.personal_month}” or “${d.personal_year}”: periods from your numerology cycles</li>
<li>“${d.custom}” or “${d.open}”</li>
</ul>
<p>You can add a review date, notes and a first reflection, which is saved to your journal.</p>
</div>
${shotFig('intentions-set', 'The Set an Intention form: the statement, fifteen theme chips with four selected, the period set to one lunar cycle ending Jan 18, 2027, a review date and a reminder switch.', 'Set from today’s Leo horoscope, with suggested themes selected.')}
</section>

<section class="feat flip">
<div>
<p class="kicker">Step 2</p>
<h2>See which readings connect</h2>
<p>You can set or connect an intention from Today’s horoscope and card of the day, the Stars horoscopes and Moon phase, your numerology numbers and cycles, a tarot reading, a lunation day in the energy calendar, or a journal entry. A reading that is connected shows the intention beneath it.</p>
<p>When a reading on Today shares themes with an active intention, Today says so and names the shared themes, for example “First Quarter · Aries shares Confidence with ‘Say plainly what I need’.” Choose Save connection to add it to the intention’s timeline, or Not now to dismiss it. Nothing is connected unless you choose it.</p>
</div>
${shotFig('intentions-reading', 'Today’s Leo horoscope with a highlighted chip reading “Say plainly what I need” beneath it, and a smaller Set an intention button.', 'A connected intention appears under the reading.')}
</section>

<section class="feat">
<div>
<p class="kicker">Step 3</p>
<h2>Reflect and look back</h2>
<p>Choose Reflect to write a reflection. The app offers a prompt, such as “What has this intention brought to your attention?”, and saves what you write to your journal, linked to the intention.</p>
<p>Each intention keeps a timeline: when you set it, the readings you connected, your reflections, and every pause, continuation or change. If you reword an intention, the timeline keeps the earlier wording.</p>
<p>With Atlas+, the energy calendar’s month view marks the days an intention starts, ends or comes up for review. If you turn on the reminder and daily notifications, the daily insight on your review date carries one general line. It never includes the words of your intention. Your year recap in Badges counts the intentions you set, continued, completed and released.</p>
</div>
${shotFig('intentions-timeline', 'An intention’s detail view: status and theme chips, day 1 of 13 with its dates, the Reflect button, and a timeline listing the horoscope, a reflection, the card of the day, a pause and a resume.', 'The timeline of one intention.')}
</section>

<section class="feat flip">
<div>
<p class="kicker">Step 4</p>
<h2>Look after it your way</h2>
<p>An intention stays under your control. From its menu you can:</p>
<ul>
<li><strong>Edit</strong> its wording, themes, end date, review date, reminder or notes</li>
<li><strong>Continue</strong> it for another period</li>
<li><strong>Pause</strong> it, and resume it later</li>
<li><strong>Complete</strong> it, or <strong>Release</strong> it when it no longer fits</li>
<li><strong>Delete</strong> it with its timeline. Your reflections stay in your journal.</li>
</ul>
<p>All of your intentions, active, paused and closed, are listed in More › Intentions.</p>
</div>
${shotFig('intentions-actions', 'The intention menu with Edit, Continue and Pause in one group, Complete and Release in another, and Delete on its own.', 'Every action is in the intention’s menu.')}
</section>

<section class="block">
<div class="section-head"><h2>Good to know</h2><p>How intentions fit with the rest of Celestial Atlas.</p></div>
<div class="facts">
<div class="mini"><h3>A space for reflection</h3><p>Readings are symbolic. Nothing in Celestial Atlas predicts, scores or judges whether an intention is fulfilled.</p></div>
<div class="mini"><h3>One with every account</h3><p>Every account holds one intention, and Atlas+ holds multiple intentions at once. Sign in with Google or email to keep them in your account, on every device you use.</p></div>
<div class="mini"><h3>Private to you</h3><p>Only you can see your intentions. They stay until you delete them, and they are deleted with your account. Reflections follow the journal’s one-year expiry.</p></div>
</div>
<p class="note">More about your data is in our <a href="/privacy">privacy policy</a>. Questions are answered on the <a href="/support">support</a> page.</p>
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
${qa('How do I change my birth details?', `Go to More › Settings (the gear at the top right of the More page) › Birth details, make your changes, and choose Save changes.`)}
${qa('How do I change the language or appearance?', `Go to More › Settings. Celestial Atlas is available in English, Spanish, French and German, with light, dark and system themes.`)}
${qa('How do I turn daily notifications on or off?', `Go to More › Settings › Notifications and choose the time you want your daily insight. If notifications are blocked, allow them for Celestial Atlas in your phone or browser settings. On iPhone, first add Celestial Atlas to your Home Screen (Share, then Add to Home Screen) and open it from there.`)}
${qa('Is astrology a prediction?', `No. Astrology, numerology and tarot are presented as symbolic traditions for reflection and entertainment. They are not scientific prediction and are not medical, legal, financial or other professional advice.`)}

<h2 id="account">Your account</h2>
${qa('How do I sign in on another device?', `Open the app on the other device and sign in with the same Google account, or the same email address and password.`)}
${qa('I forgot my password.', `On the sign-in screen, choose Forgot password? and enter your email address. If an account exists for it, we send a link to set a new password. If you signed up with Google, choose Continue with Google instead.`)}
${qa("I didn't receive an email from Celestial Atlas.", `Emails come from no-reply@celestialatlas.app. Check your spam or junk folder, and make sure you entered the right address. If it still hasn't arrived after a few minutes, try again or contact us.`)}
${qa('How do I sign out?', `Go to More › Settings and choose Sign out. Your birth details and journal stay in your account and are removed from the device.`)}
${qa('What does Reset app &amp; start over do?', `It signs you out and clears Celestial Atlas from this device. It does not delete your account; to do that, see <a href="#delete-account">Delete your account</a>.`)}

<h2 id="using">Using the app</h2>
${qa('Which tarot readings are free?', `The Daily Draw, one card with the Traditional deck, is free, with one draw every 12 hours. Atlas+ adds every deck and spread, with 10 draws in any 24 hours: five illustrated decks of 78 cards, and spreads from three cards to the 14-card Life &amp; Love Grand Spread. The card of the day on Today does not count toward either limit.`)}
${qa('How many birth charts can I keep?', `The free plan keeps your own chart. With Atlas+ you can keep up to 7 more for family and friends, 8 in all. Manage them in More › Charts.`)}
${qa('What are badges?', `Small marks of time spent with the sky, earned as you use the app: opening it on different days, saving to your journal, drawing tarot cards, and moments such as a new or full Moon. There are no streaks to keep and nothing to lose: once earned, a badge stays. See them in More › Badges.`)}
${qa('How do I use a special event code?', `Some events give out a code for a secret badge. Go to More › Badges, choose Enter a code, and type the code exactly as you received it.`)}
${qa('How do I share a reading or a badge?', `Choose the share icon on a horoscope, a number or a tarot reading, or Share in an earned badge's window. Pick a network, copy the link, or save the image card. Shared links show the card as their preview and open straight in the app for anyone who has it installed on Android, or on the website for everyone else.`)}
${qa('A shared link opened in my browser instead of the app.', `Make sure the Celestial Atlas app from Google Play is installed and up to date. On Android, open Settings › Apps › Celestial Atlas › Open by default and check that links to www.celestialatlas.app are allowed.`)}

<h2 id="billing">Billing and Atlas+</h2>
${qa('What does Atlas+ include?', `Weekly forecasts, and monthly forecasts with key dates, for every sign; your full birth chart from Mercury to Pluto; the energy calendar by week, month and year; the Atlas Report, your chart, numbers and tarot in one reading on life and love; every tarot deck and spread, with 10 draws in any 24 hours; multiple intentions at once; and up to 8 saved charts.`)}
${qa('How much does it cost?', `Atlas+ costs US$6.99 a year, with a 3-day free trial. It renews automatically each year until you cancel. Google Play may show the price in your local currency.`)}
${qa('Will I be charged for the free trial?', `No. If you cancel before the 3-day trial ends, you are not charged.`)}
${qa('How do I cancel?', `Cancel through the same place you subscribed. In the app, choose the Current plan card at the top of the More page, then Manage; it opens the right place for your subscription:</p>
<ul>
<li><strong>Google Play (Android):</strong> or open Google Play, tap your profile picture, then Payments &amp; subscriptions › Subscriptions, choose Celestial Atlas and tap Cancel subscription.</li>
<li><strong>Website (Stripe):</strong> Manage opens Stripe's secure billing page, where you can cancel.</li>
</ul>
<p>When you cancel, Atlas+ stays active until the end of the period you have paid for.`)}
${qa('How do I update my payment method or see my invoices?', `For a website subscription, choose the Current plan card at the top of the More page, then Manage. Stripe's secure billing page lets you change your card and download invoices. For Google Play, manage your payment method in Google Play › Payments &amp; subscriptions.`)}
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
<li>Go to More › Settings.</li>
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
    ['Badges: the badges you earn and when, the number of days you have opened the app and the date of the last one, which Major Arcana cards you have drawn, and which kinds of reading you have saved', 'You use the app while signed in', 'To award badges', 'Until you delete your account'],
    ['Plan and subscription status, renewal date, and the customer, subscription or purchase identifiers from Stripe or Google Play', 'You start a trial or subscription to Atlas+', 'To provide Atlas+ and keep it in sync with your purchase', 'Until you delete your account (Stripe and Google Play keep their own payment records as tax law requires)'],
    ['Notification address for your device, its language, and the text of your next two weeks of daily readings (written on your device)', 'You turn on notifications', 'To deliver your daily reading at the time you chose', 'Each message is deleted once sent; the device address is deleted when you turn notifications off, or after 60 days without use'],
    ['Technical logs: IP address, browser or device type, the address requested, time', 'Whenever you use Celestial Atlas', 'To run the service securely and fix problems', 'Kept by our hosting and database providers for a limited period (typically days to a few weeks)'],
  ].map(row).join('\n');
  return page(
    'Privacy policy — Celestial Atlas',
    'How Celestial Atlas collects, uses, stores and protects personal data, including data received from Google.',
    `<h1>Privacy policy</h1>
<p class="small">Last updated: 17 December 2026</p>
<h2>The short version</h2>
<ul>
<li>You need an account to use Celestial Atlas. You can sign in with Google or with an email address and password. The Reading Room and these legal pages are open to everyone without one.</li>
<li>Charts, numbers and tarot draws are calculated on your device.</li>
<li>We store your email address, your saved charts, your journal, your badges and your membership status with your account, so they are available on every device where you sign in.</li>
<li>If you sign in with Google, we receive only your name, email address and profile picture link.</li>
<li>No ads, no advertising or analytics trackers, and we do not sell or share personal data.</li>
</ul>
<h2>1. Who we are</h2>
<p>Celestial Atlas — the website www.celestialatlas.app, the web app and the Celestial Atlas app for Android — is operated by ${OPERATOR}, an Arizona limited liability company ("we", "us"). We are responsible for the personal data described here. Questions and requests: <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a>, or by post to ${ADDRESS}.</p>
<h2>2. What we collect and why</h2>
<div class="table" tabindex="0" role="region" aria-label="What we collect and why"><table>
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
<p>While you are signed in, Celestial Atlas keeps a copy of your chart details, saved charts, journal and badges on your device, along with your language, appearance and notification settings and your sign-in session, in your browser's or phone's local storage. We use no advertising or analytics cookies. Signing out removes your personal data from the device. More › Settings › Reset erases everything, as does clearing the site's data in your browser or uninstalling the app.</p>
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
<li>Open Celestial Atlas and sign in, then go to More › Settings.</li>
<li>If you have an Atlas+ subscription that will renew, cancel it first: on Android in Google Play › Payments &amp; subscriptions; for a website subscription, choose the Current plan card at the top of the More page, then Manage.</li>
<li>Choose Delete account and confirm.</li>
</ol>
<p>This immediately deletes your account, email address, saved charts, journal entries, badges, membership record and notification devices. Stripe and Google Play keep their own payment records as tax law requires, and minimal transaction records may be kept where the law requires it. Cannot sign in? Email <a href="mailto:${PRIVACY_EMAIL}">${PRIVACY_EMAIL}</a> from your account's address and we will delete it within 30 days. Uninstalling the app does not delete your account.</p>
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


// ---------------------------------------------------------------------------
// The Reading Room: free long-form articles from editorial/articles (see reading-room.ts).

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2027-01-05" → "January 5, 2027", read as written (no time zone shift). */
export const longDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
const READING_ROOM_DESCRIPTION =
  'Free long-form articles on how Celestial Atlas readings are made: the astronomy behind a chart, the symbolic traditions used to read it, and the limits of interpretation.';

const tagList = (tags: string[]) =>
  `<ul class="tags" aria-label="Tags">${tags.map(t => `<li><a href="${READING_ROOM_PATH}?tag=${tagSlug(t)}">${esc(t)}</a></li>`).join('')}</ul>`;

const articleCard = (a: ArticleCard, heading: 'h2' | 'h3' = 'h3') => {
  const pillar = pillarById(a.pillar);
  const hay = [a.title, a.subtitle, a.excerpt, a.tags.join(' '), pillar?.name ?? '', a.id].join(' ').toLowerCase();
  return `<article class="rr-card" data-rr="${esc(hay)}" data-cat="${pillar?.slug ?? ''}" data-tags="${a.tags.map(tagSlug).join(' ')}">
${a.image ? `<img src="${esc(a.image.src)}" alt="${esc(a.image.alt)}" loading="lazy" width="640" height="360" />` : ''}<div class="in">
<p class="rr-meta">${esc(pillar?.name ?? '')}</p>
<${heading}><a href="${articlePath(a.slug)}">${esc(a.title)}</a></${heading}>
<p>${esc(a.excerpt)}</p>
<p class="rr-meta"><time datetime="${esc(a.datePublished)}">${longDate(a.datePublished)}</time> · ${a.minutes} min read</p>
${tagList(a.tags)}
</div></article>`;
};

// Cross links in an article: a popup card with the link's summary and a link onward. Hovering
// with a mouse or keyboard focus opens it. A click or tap always follows the link, in a new tab.
// Without scripts the links work as ordinary links.
const XREF_SCRIPT = `<script>
(function(){
var links=[].slice.call(document.querySelectorAll('a.xref'));if(!links.length)return;
var pop=document.createElement('div');pop.className='xref-pop';pop.id='xref-pop';pop.setAttribute('role','dialog');pop.hidden=true;document.body.appendChild(pop);
var cur=null,timer=0,touch=false;
function el(tag,cls,text){var e=document.createElement(tag);e.className=cls;e.textContent=text;return e;}
function place(a){var r=a.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,vw=document.documentElement.clientWidth;
var left=Math.max(16,Math.min(r.left,vw-w-16)),top=r.bottom+8;if(top+h>window.innerHeight&&r.top-h-8>0)top=r.top-h-8;
pop.style.left=(left+window.scrollX)+'px';pop.style.top=(top+window.scrollY)+'px';}
function show(a){clearTimeout(timer);if(cur===a&&!pop.hidden)return;cur=a;var d=a.dataset;pop.textContent='';
var k=el('p','xp-k','');k.appendChild(el('span','xp-chip',d.xrefChip));k.appendChild(el('span','',d.xrefMeta));pop.appendChild(k);
pop.appendChild(el('p','xp-t',d.xrefTitle));pop.appendChild(el('p','xp-s',d.xrefSummary));
var go=el('a','xp-a',d.xrefAction+' \u2192');go.href=a.getAttribute('href');if(a.target){go.target=a.target;go.rel=a.rel;}pop.appendChild(go);
pop.setAttribute('aria-label',d.xrefTitle);pop.hidden=false;a.setAttribute('aria-describedby','xref-pop');place(a);}
function hide(){clearTimeout(timer);if(cur)cur.removeAttribute('aria-describedby');pop.hidden=true;cur=null;}
function later(){clearTimeout(timer);timer=setTimeout(hide,250);}
links.forEach(function(a){
a.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse';if(touch)hide();});
a.addEventListener('mouseenter',function(){if(!touch){clearTimeout(timer);timer=setTimeout(function(){show(a);},120);}});
a.addEventListener('mouseleave',function(){if(!touch)later();});
a.addEventListener('focus',function(){if(!touch)show(a);});
a.addEventListener('blur',function(e){if(!pop.contains(e.relatedTarget))later();});
a.addEventListener('click',function(){hide();});});
pop.addEventListener('mouseenter',function(){clearTimeout(timer);});pop.addEventListener('mouseleave',function(){if(!touch)later();});
pop.addEventListener('focusout',function(e){if(e.relatedTarget!==cur&&!pop.contains(e.relatedTarget))later();});
document.addEventListener('keydown',function(e){touch=false;if(e.key==='Escape'&&!pop.hidden){var a=cur;hide();if(a)a.focus();}});
document.addEventListener('click',function(e){if(!pop.hidden&&!pop.contains(e.target)&&e.target.closest('a.xref')!==cur)hide();});
window.addEventListener('resize',function(){if(cur&&!pop.hidden)place(cur);});
})();
</script>`;

// Search, category and tag filters for the index page. Without scripts every article is listed.
const READING_ROOM_SCRIPT = `<script>
(function(){
var q=document.getElementById('rr-q'),status=document.getElementById('rr-status');
var items=[].slice.call(document.querySelectorAll('[data-rr]')),sections=[].slice.call(document.querySelectorAll('.rr-section'));
var cats=[].slice.call(document.querySelectorAll('button[data-cat]'));
var names=JSON.parse(document.getElementById('rr-tags').textContent);
var p=new URLSearchParams(location.search),tag=p.get('tag')||'',cat=p.get('category')||'';
q.value=p.get('q')||'';
function run(){
var words=q.value.toLowerCase().split(/\\s+/).filter(Boolean),n=0;
items.forEach(function(el){var ok=(!cat||el.dataset.cat===cat)&&(!tag||el.dataset.tags.split(' ').indexOf(tag)>=0)&&words.every(function(w){return el.dataset.rr.indexOf(w)>=0});el.hidden=!ok;if(ok)n++});
sections.forEach(function(s){s.hidden=!s.querySelector('[data-rr]:not([hidden])')});
cats.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.cat===cat))});
var filtered=words.length||tag||cat;
status.textContent='';
if(filtered){
var t=tag?'\\u201c'+(names[tag]||tag)+'\\u201d':'';
status.append(n===0?'No articles match'+(t?' the tag '+t:'')+'. ':(n===1?'1 article':n+' articles')+(t?' tagged '+t:'')+'. ');
var clear=document.createElement('button');clear.type='button';clear.textContent='Show all articles';
clear.onclick=function(){q.value='';tag='';cat='';run();q.focus()};status.append(clear);
}
var u=new URLSearchParams();if(q.value.trim())u.set('q',q.value.trim());if(cat)u.set('category',cat);if(tag)u.set('tag',tag);
history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:''));
}
q.addEventListener('input',run);
cats.forEach(function(b){b.addEventListener('click',function(){cat=b.dataset.cat;run()})});
run();
})();
</script>`;

/** The Reading Room index: articles grouped by category, with search and tag filters. */
export function readingRoomHtml(articles: ArticleCard[]): string {
  const groups = PILLARS.map(p => ({ p, list: articles.filter(a => a.pillar === p.id) })).filter(g => g.list.length);
  const tagNames: Record<string, string> = {};
  for (const a of articles) for (const t of a.tags) tagNames[tagSlug(t)] = t;
  const body = articles.length
    ? `<div class="rr-tools">
<div class="rr-search" role="search"><label for="rr-q">Search articles</label><input id="rr-q" type="search" autocomplete="off" placeholder="Try “ephemeris” or “Life Path”" /></div>
<div class="chips" role="group" aria-label="Categories"><button type="button" class="chip" data-cat="" aria-pressed="true">All</button>${groups
        .map(g => `<button type="button" class="chip" data-cat="${g.p.slug}" aria-pressed="false">${esc(g.p.name)}</button>`)
        .join('')}</div>
<p id="rr-status" class="rr-status" role="status" aria-live="polite"></p>
</div>
${groups
  .map(g => `<section class="rr-section" aria-labelledby="cat-${g.p.slug}"><h2 id="cat-${g.p.slug}">${esc(g.p.name)}</h2><div class="rr-grid">${g.list.map(a => articleCard(a)).join('\n')}</div></section>`)
  .join('\n')}
<script type="application/json" id="rr-tags">${JSON.stringify(tagNames).replace(/</g, '\\u003c')}</script>
${READING_ROOM_SCRIPT}`
    : `<p class="rr-empty">The first articles are being written. They will appear here as they are published.</p>`;
  return page(
    'Reading Room | Celestial Atlas',
    READING_ROOM_DESCRIPTION,
    `<div class="rr">
<p class="kicker">Free articles</p>
<h1>Reading Room</h1>
<p class="rr-intro">${READING_ROOM_DESCRIPTION}</p>
${body}
</div>`,
    `<link rel="canonical" href="${SITE}${READING_ROOM_PATH}" />
<meta property="og:url" content="${SITE}${READING_ROOM_PATH}" />`,
    true,
  );
}

/** JSON-LD inside a script element: "<" is escaped so the text cannot close the element. */
const jsonLd = (data: unknown) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** One article page. */
export function articleHtml(a: Published): string {
  const v = a.view;
  const pillar = pillarById(v.pillar)!;
  const abs = (src: string) => (src.startsWith('/') ? `${SITE}${src}` : src);
  const image = a.social.image ? abs(a.social.image) : null;
  const head = [
    `<link rel="canonical" href="${a.canonical}" />`,
    `<meta property="og:url" content="${a.canonical}" />`,
    `<meta property="og:site_name" content="Celestial Atlas" />`,
    image ? `<meta property="og:image" content="${esc(image)}" />` : '',
    image && a.social.imageAlt ? `<meta property="og:image:alt" content="${esc(a.social.imageAlt)}" />` : '',
    `<meta property="article:published_time" content="${esc(v.datePublished)}" />`,
    v.dateModified ? `<meta property="article:modified_time" content="${esc(v.dateModified)}" />` : '',
    `<meta property="article:section" content="${esc(pillar.name)}" />`,
    ...v.tags.map(t => `<meta property="article:tag" content="${esc(t)}" />`),
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${esc(a.social.title)}" />`,
    `<meta name="twitter:description" content="${esc(a.social.description)}" />`,
    image ? `<meta name="twitter:image" content="${esc(image)}" />` : '',
    image && a.social.imageAlt ? `<meta name="twitter:image:alt" content="${esc(a.social.imageAlt)}" />` : '',
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: v.title,
      alternativeHeadline: v.subtitle,
      description: a.seo.description,
      ...(v.image ? { image: [abs(v.image.src)] } : {}),
      author: {
        '@type': 'Person', name: v.author!.name, ...(v.author!.url ? { url: v.author!.url } : {}),
        ...(v.author!.title ? { jobTitle: v.author!.title } : {}),
        ...(v.author!.affiliation ? { affiliation: { '@type': 'Organization', name: v.author!.affiliation } } : {}),
      },
      publisher: { '@type': 'Organization', name: 'Celestial Atlas', logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } },
      datePublished: v.datePublished,
      dateModified: v.dateModified ?? v.datePublished,
      mainEntityOfPage: a.canonical,
      url: a.canonical,
      articleSection: pillar.name,
      keywords: v.tags.join(', '),
      isAccessibleForFree: true,
    }),
  ]
    .filter(Boolean)
    .join('\n');
  const figure = v.image
    ? `<figure><img src="${esc(v.image.src)}" alt="${esc(v.image.alt)}" width="1600" height="900" />${
        v.image.caption || v.image.credit
          ? `<figcaption>${esc([v.image.caption, v.image.credit].filter(Boolean).join(' '))}</figcaption>`
          : ''
      }</figure>`
    : '';
  const toc =
    v.toc.length >= 3
      ? `<nav class="toc" aria-labelledby="toc-h"><h2 id="toc-h">In this article</h2><ol>${v.toc
          .map(t => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`)
          .join('')}</ol></nav>`
      : '';
  const byline = [
    (v.author!.url ? `By <a href="${esc(v.author!.url)}">${esc(v.author!.name)}</a>` : `By ${esc(v.author!.name)}`)
      + (authorRole(v.author!) ? ` - ${esc(authorRole(v.author!))}` : ''),
    `<time datetime="${esc(v.datePublished)}">${longDate(v.datePublished)}</time>`,
    v.dateModified && v.dateModified.slice(0, 10) !== v.datePublished.slice(0, 10)
      ? `Updated <time datetime="${esc(v.dateModified)}">${longDate(v.dateModified)}</time>`
      : '',
    `${v.minutes} min read`,
  ]
    .filter(Boolean)
    .join(' · ');
  const related = v.related.length
    ? `<section class="related" aria-labelledby="related-h"><h2 id="related-h">Related reading</h2><div class="rr-grid">${v.related
        .map(r => articleCard(r))
        .join('\n')}</div></section>`
    : '';
  return page(
    a.seo.title,
    a.seo.description,
    `<article class="doc article">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${READING_ROOM_PATH}">Reading Room</a> › <a href="${READING_ROOM_PATH}?category=${pillar.slug}">${esc(pillar.name)}</a></nav>
<h1>${esc(v.title)}</h1>
<p class="deck">${esc(v.subtitle)}</p>
<p class="small">${byline}</p>
${tagList(v.tags)}
${figure}
${toc}
${v.html}
<aside class="cta" aria-label="Celestial Atlas">
${v.cta ? `<p>${esc(v.cta)}</p>` : ''}<a class="btn btn-gold" href="${APP}">Open Celestial Atlas</a>
</aside>
${v.mediumUrl ? `<p class="small">This article also appears on <a href="${esc(v.mediumUrl)}" rel="noopener noreferrer">Medium</a>.</p>` : ''}
</article>
${related}
${v.html.includes('class="xref"') ? XREF_SCRIPT : ''}`,
    head,
    true,
    { title: a.social.title, description: a.social.description, type: 'article' },
  );
}

/** Writes the Reading Room pages, the app's JSON and the article images into the build. */
export function writeReadingRoom(articlesDir: string, outDir: string): Map<string, string> {
  const { articles, errors } = buildReadingRoom(readPackages(articlesDir));
  if (errors.length) throw new Error(`Reading Room: fix these before building:\n- ${errors.join('\n- ')}`);
  const room = path.join(outDir, 'reading-room');
  fs.mkdirSync(room, { recursive: true });
  const cards = articles.map(a => cardOf(a.view));
  fs.writeFileSync(path.join(outDir, 'reading-room.html'), readingRoomHtml(cards));
  // Not index.json: the host would serve a folder's index file at /reading-room in place of the page.
  fs.writeFileSync(path.join(room, 'articles.json'), JSON.stringify({ articles: cards }));
  for (const a of articles) {
    fs.writeFileSync(path.join(room, `${a.view.slug}.html`), articleHtml(a));
    fs.writeFileSync(path.join(room, `${a.view.slug}.json`), JSON.stringify(a.view));
    if (a.images.length) {
      fs.mkdirSync(path.join(room, a.view.slug, 'images'), { recursive: true });
      for (const img of a.images) fs.copyFileSync(path.join(articlesDir, a.dir, img), path.join(room, a.view.slug, img));
    }
    if (a.pending.length) console.log(`Reading Room: ${a.view.id} links to ${a.pending.join(', ')}, not published yet (plain text for now).`);
  }
  // Published articles by roadmap ID, so other pages can link to them.
  return new Map(articles.map(a => [a.view.id, articlePath(a.view.slug)]));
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
  let calculatorScript = '';
  return {
    name: 'celestial-public-pages',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      enabled = config.mode !== 'android';
    },
    // The compiled Personal Year calculator's file name (the "pycalc" entry in vite.config.ts).
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle))
        if (chunk.type === 'chunk' && chunk.isEntry && chunk.name === 'pycalc') calculatorScript = `/${chunk.fileName}`;
    },
    // Written after the bundle: Vite drops HTML files emitted as assets.
    closeBundle() {
      if (!enabled) return;
      copySiteAssets(root, outDir);
      fs.writeFileSync(path.join(outDir, 'home.html'), homeHtml());
      fs.writeFileSync(path.join(outDir, 'support.html'), supportHtml());
      fs.writeFileSync(path.join(outDir, 'intentions.html'), intentionsHtml());
      fs.writeFileSync(path.join(outDir, 'privacy.html'), privacyHtml());
      fs.writeFileSync(path.join(outDir, 'terms.html'), legalHtml('terms'));
      const articles = writeReadingRoom(path.resolve(root, '..', 'editorial', 'articles'), outDir);
      if (!calculatorScript) throw new Error('Personal Year calculator script not found in the bundle');
      // Every year's pages, so a year keeps its addresses after the next year becomes current (docs/campaigns/personal-year/rollover.md).
      const campaign = allPersonalYearPages(page, calculatorScript, { resolve: id => articles.get(id) ?? null });
      for (const p of campaign) {
        fs.mkdirSync(path.dirname(path.join(outDir, p.file)), { recursive: true });
        fs.writeFileSync(path.join(outDir, p.file), p.html);
      }
      // The sitemap (app/sitemap.ts) lists the published campaign pages from this file.
      fs.writeFileSync(path.join(outDir, 'campaign-pages.json'), JSON.stringify({
        pages: campaign.filter(p => p.published).map(p => ({ path: p.path, lastModified: p.lastModified })),
      }));
    },
  };
}
