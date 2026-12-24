// Static pages for the Personal Year campaign, written by prerender.ts: the numerology hub, the
// campaign landing page, the nine Personal Year pages, the monthly guide, the reflection page and
// the calculator. The text of each page is a Markdown file in editorial/campaigns/personal-year-
// <year>/ (format: WRITING-BRIEF.md there); placeholders such as {{calculator}} become live parts.
//
// A page its campaign configuration does not mark as published is still written, so the owner can
// review it at its address, but with noindex, a draft notice and no sitemap entry; and published
// pages drop their links to it. `{Unverified}` marks are highlighted, and a published page may not
// contain one (tests/personalYearPages.test.ts).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PERSONAL_MONTH_EN, PERSONAL_YEAR } from './src/engine/cycleText.ts';
import { personalMonth } from './src/engine/cycles.ts';
import {
  CALCULATOR_PATH, CAMPAIGNS, CURRENT_CAMPAIGN, HUB_PATH, PERSONAL_YEAR_NUMBERS, SITE, cardPath, landingPath, monthlyPath, personalYearPath, reflectionPath,
  type PersonalYearCampaign, type PersonalYearNumber, type Published,
} from './src/campaigns/personalYear.ts';
import { PERSONAL_YEAR_CARDS, cardAlt } from './src/campaigns/personalYearContent.ts';
import { renderMarkdown } from './src/reading/markdown.ts';
import { parseYaml } from './src/reading/yaml.ts';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type PageFn = (title: string, description: string, body: string, head?: string, wide?: boolean, social?: { type?: 'website' | 'article' }) => string;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const PY_STYLE = `<style>
.py{max-width:880px;margin:0 auto;padding:40px 24px 72px}
.py h1{font-size:clamp(40px,6vw,60px);line-height:1.05;margin:14px 0 12px}
.py .lead{max-width:none}
.py-calc{background:var(--glow),var(--card);border:1px solid var(--line);border-radius:24px;padding:24px;box-shadow:var(--shadow);margin:24px 0}
.py-calc form{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;align-items:end}
.py-field{display:flex;flex-direction:column;gap:6px}
.py-label{font-size:14px;color:var(--muted)}
.py select{font:500 16px/1.2 var(--ui);color:var(--ink);background:var(--chip);border:1px solid var(--line-strong);border-radius:12px;padding:12px;min-height:48px;width:100%}
.py select:focus-visible,.py button:focus-visible,.py summary:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
.py select[aria-invalid=true]{border-color:#ff8a8a}
.py button.btn{cursor:pointer;justify-content:center;min-height:48px}
.py-calc form button{grid-column:1/-1;justify-self:start;min-width:min(100%,300px)}
.py-error{color:#ffb4b4;min-height:1.4em;margin:10px 0 0;font-size:15px}
.py-note{color:var(--teal);font-size:14px;margin:12px 0 0}
.py-result{margin-top:8px}
.py-headline{text-align:center;padding:12px 0 4px}
.py-eyebrow{margin:0;color:var(--violet-bright);letter-spacing:.14em;text-transform:uppercase;font-size:13px}
.py-number{margin:4px 0 0;font:800 clamp(96px,22vw,150px)/1 var(--ui);background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.py-headline h2{font-size:clamp(26px,4vw,34px);margin:6px 0 0}
.py-headline h2:focus{outline:none}
.py-title{font:600 clamp(24px,3.4vw,30px)/1.2 var(--display);color:var(--gold-bright);margin:6px 0 0}
.py-themes{color:var(--muted);margin:6px 0 0;letter-spacing:.04em}
.py-lead{font-size:18px;color:var(--body);margin:20px 0 8px}
.py-statement{font:500 italic 24px/1.3 var(--display);color:var(--ink);margin:0 0 24px}
.py-cycle{list-style:none;padding:0;margin:0 0 24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.py-cycle li{border:1px solid var(--line);border-radius:16px;padding:12px;text-align:center;display:flex;flex-direction:column;gap:2px}
.py-cycle li[aria-current]{border-color:var(--gold);background:rgb(255 181 71/.08)}
.py-cycle-year{font-size:13px;color:var(--muted)}
.py-cycle-num{font:800 30px/1.1 var(--ui);color:var(--ink)}
.py-cycle-title{font-size:13px;color:var(--body);overflow-wrap:anywhere}
.py .btn{white-space:normal;text-align:center;line-height:1.25;max-width:100%}
@media (min-width:375px) and (max-width:429px){.py-cycle li{padding:12px 8px}.py-cycle-title{font-size:11px}}
@media (max-width:374px){.py-cycle{grid-template-columns:1fr;gap:8px}.py-cycle li{flex-direction:row;align-items:center;gap:12px;text-align:left;padding:10px 14px}.py-cycle-num{font-size:24px;min-width:1.2em;text-align:center}}
.py-months{list-style:none;padding:0;margin:0 0 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.py-months li{border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:grid;grid-template-columns:1fr auto;gap:2px 10px}
.py-month-name{font-weight:600;color:var(--ink)}
.py-month-num{font:800 22px/1 var(--ui);color:var(--gold-bright);grid-row:span 2;align-self:center}
.py-month-text{font-size:14px;color:var(--body)}
.py-method{border:1px solid var(--line);border-radius:16px;padding:14px 18px;margin:0 0 28px}
.py-method summary{cursor:pointer;color:var(--ink);font-weight:600}
.py-method ol{padding-left:20px}
.py-share{border-top:1px solid var(--line);padding-top:8px}
.py-app{border:1px solid var(--line);border-radius:16px;padding:6px 18px 18px;margin:24px 0}
.py-figure{margin:12px 0 16px;max-width:420px}
.py-card{width:100%;height:auto;border-radius:16px;border:1px solid var(--line)}
.py-share select{max-width:320px;margin:6px 0 14px}
.py-muted{color:var(--muted);font-size:14px}
.py-status{color:var(--teal);min-height:1.4em}
@media (max-width:520px){.py{padding:24px 16px 56px}.py-calc{padding:18px}.py-cycle{gap:6px}.py-cycle li{padding:10px 6px}.py .actions .btn{width:100%}}
.py-crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0 0 18px;font-size:14px;color:var(--muted)}
.py-crumbs li+li::before{content:"›";margin-right:6px;color:var(--muted)}
.py-crumbs a{color:var(--body)}
.py-draft{border:1px dashed var(--gold);border-radius:14px;padding:10px 14px;color:var(--gold-bright);font-size:14px;margin:0 0 18px}
.py-unverified{background:rgb(255 181 71/.18);color:var(--gold-bright);border-radius:4px;padding:0 4px}
.py-jump{font-size:15px;color:var(--muted);margin:0 0 8px}
.py-doc h2{font-size:clamp(26px,3.6vw,32px);line-height:1.2;margin:44px 0 10px}
.py-doc h3{font-size:21px;line-height:1.3;margin:24px 0 6px}
.py-doc ul,.py-doc ol{padding-left:22px}.py-doc li{margin:6px 0}
.py-doc .py-months,.py-doc .py-years,.py-doc .py-nine{padding-left:0}
.py-years{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin:16px 0 8px}
.py-years li{margin:0}
.py-years a,.py-years .py-year-card{display:flex;flex-direction:column;gap:4px;height:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:18px;padding:16px;color:var(--body);text-decoration:none;background:var(--card)}
.py-years a:hover{border-color:var(--gold)}
.py-years a:focus-visible,.py-nav a:focus-visible,.py-nine a:focus-visible,.py-table:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
.py-year-num{font:800 40px/1 var(--ui);background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.py-year-title{font:600 20px/1.25 var(--display);color:var(--gold-bright)}
.py-year-line{font-size:14px}
.py-table{overflow-x:auto;border:1px solid var(--line);border-radius:16px;margin:16px 0}
.py-table table{border-collapse:collapse;width:100%;min-width:640px;font-size:15px}
.py-table caption{text-align:left;padding:12px 14px;color:var(--muted);font-size:14px}
.py-table th,.py-table td{padding:8px 6px;text-align:center;border-top:1px solid var(--line)}
.py-table thead th{color:var(--muted);font-weight:500}
.py-table tbody th{color:var(--gold-bright)}
.py-table abbr{text-decoration:none}
.py-cyclenav{border-top:1px solid var(--line);margin-top:44px;padding-top:20px}
.py-nav{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 16px}
.py-nav a,.py-nav span{border:1px solid var(--line);border-radius:999px;padding:10px 16px;color:var(--body);text-decoration:none}
.py-nine{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:0}
.py-nine li{margin:0}
.py-nine a,.py-nine span{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:12px;color:var(--ink);text-decoration:none;font-weight:700}
.py-nine [aria-current]{border-color:var(--gold);background:rgb(255 181 71/.1)}
.py-worksheet-actions{margin:18px 0 8px}
@media print{
html,body{background:#fff!important}
.site-header,.site-footer,.py-noprint,.py-crumbs,.py-draft,.py-calc,.py-cyclenav{display:none!important}
.py,.py *{color:#000!important;background:none!important;box-shadow:none!important}
.py{padding:0}
.py-reflection li{break-inside:avoid}
.py-reflection li::after{content:"";display:block;height:2.6em;border-bottom:1px solid #888}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>`;

/** The calculator form. The year is fixed by the campaign, or chosen from `years`. */
export function calculatorHtml(c: PersonalYearCampaign, years: number[] = [c.year]): string {
  const yearField =
    years.length > 1
      ? `<div class="py-field"><label class="py-label" for="py-year">Year</label><select id="py-year" name="year">${years
          .map((y) => `<option value="${y}"${y === c.year ? ' selected' : ''}>${y}</option>`)
          .join('')}</select></div>`
      : `<input type="hidden" name="year" value="${c.year}" />`;
  const data = {
    year: c.year,
    years,
    lines: PERSONAL_YEAR,
    months: PERSONAL_MONTH_EN,
    monthNames: MONTH_NAMES,
  };
  return `<section class="py-calc" data-py-calculator aria-labelledby="py-calc-title">
<h2 id="py-calc-title" style="margin:0 0 6px;font-size:28px">Calculate your Personal Year</h2>
<p class="py-muted" style="margin:0 0 16px">Only your birth month and day are needed. They stay in this page: nothing is saved or sent.</p>
<form novalidate>
<div class="py-field"><label class="py-label" for="py-month">Birth month</label><select id="py-month" name="month" required aria-describedby="py-error"><option value="">Month</option>${MONTH_NAMES.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></div>
<div class="py-field"><label class="py-label" for="py-day">Birth day</label><select id="py-day" name="day" required aria-describedby="py-error"><option value="">Day</option></select></div>
${yearField}
<button class="btn btn-gold" type="submit">Calculate my Personal Year</button>
</form>
<p class="py-error" id="py-error" role="alert"></p>
<p class="py-note" hidden></p>
<noscript><p class="py-muted">The calculator needs JavaScript. To work it out by hand: add the digits of your birth month, your birth day and the year, reducing each to one digit, then reduce the total to one digit.</p></noscript>
<div class="py-result" hidden aria-labelledby="py-result-heading"></div>
<script type="application/json" id="py-data">${json(data)}</script>
</section>`;
}


export interface PersonalYearPage {
  /** Output file under dist/, e.g. numerology/2027/personal-year-7.html */
  file: string;
  path: string;
  html: string;
  /** The publication date, or false for a draft. */
  published: Published;
  title: string;
  description: string;
  /** The page's last change for the sitemap: its `updated` date or its publication date. */
  lastModified: string | null;
}

type Kind = 'hub' | 'landing' | 'number' | 'monthly' | 'reflection' | 'calculator';

interface Meta {
  status: string;
  title: string;
  description: string;
  heading: string;
  lead: string;
  updated?: string;
}

interface Spec {
  kind: Kind;
  path: string;
  file: string;
  source: string | null;
  published: Published;
  n?: PersonalYearNumber;
  crumb: string;
}

/** The folder holding a campaign's page texts. */
/**
 * The home page's campaign block: shown once the landing page is published, during the promotion
 * days (inclusive) as of the build date, so it drops off with the first deploy after the end date.
 */
export function campaignHomeBlock(c: PersonalYearCampaign, buildDate: Date = new Date()): string {
  const today = buildDate.toISOString().slice(0, 10);
  if (!c.published.landing || !c.promotion.featured || today < c.promotion.start || today > c.promotion.end) return '';
  return `<section id="personal-year" class="block" aria-labelledby="personal-year-h">
<div class="section-head"><h2 id="personal-year-h">Discover your ${c.year} Personal Year</h2><p>Numerology gives each calendar year a theme for reflection. Find yours from your birth month and day, with the twelve Personal Months and prompts for the year ahead. Free, with no account.</p></div>
<div class="actions"><a class="btn btn-gold" href="${landingPath(c)}">Find my ${c.year} Personal Year</a></div>
</section>`;
}

export const contentDirFor = (year: number) =>
  fileURLToPath(new URL(`../editorial/campaigns/personal-year-${year}/`, import.meta.url));

const PLACEHOLDER = /^\{\{([a-z-]+)\}\}$/;
const ALLOWED: Record<Kind, string[]> = {
  hub: [],
  landing: ['calculator', 'years'],
  number: ['calculator', 'months', 'cycle'],
  monthly: ['calculator', 'month-table'],
  reflection: ['worksheet'],
  calculator: ['calculator'],
};

/** Splits a page file into its header block and Markdown body. */
export function readContent(file: string): { meta: Meta; body: string } {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error(`${file}: missing the header block between --- lines`);
  const y = parseYaml(m[1]);
  const str = (k: keyof Meta, required = true) => {
    const v = y[k];
    if (v == null && !required) return undefined;
    if (typeof v !== 'string' || !v.trim()) throw new Error(`${file}: header "${k}" must be text`);
    return v.trim();
  };
  return {
    meta: { status: str('status')!, title: str('title')!, description: str('description')!, heading: str('heading')!, lead: str('lead')!, updated: str('updated', false) },
    body: m[2],
  };
}

/** Plain text of a Markdown fragment, for structured data. */
const plain = (md: string) =>
  md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\s+/g, ' ').trim();

/** The questions under "## Frequently asked questions": each ### heading and the text after it. */
export function faqOf(body: string): { q: string; a: string }[] {
  const lines = body.split('\n');
  const start = lines.findIndex((l) => /^##\s+Frequently asked questions\s*$/i.test(l));
  if (start < 0) return [];
  const out: { q: string; a: string[] }[] = [];
  for (const l of lines.slice(start + 1)) {
    if (/^##\s/.test(l) || PLACEHOLDER.test(l.trim())) break;
    const h = /^###\s+(.+)$/.exec(l);
    if (h) out.push({ q: plain(h[1]), a: [] });
    else if (out.length && l.trim()) out[out.length - 1].a.push(l.trim().replace(/^[-*]\s+|^\d+\.\s+/, ''));
  }
  return out.map((f) => ({ q: f.q, a: plain(f.a.join(' ')) })).filter((f) => f.a);
}

const card = (n: PersonalYearNumber) => PERSONAL_YEAR_CARDS[n];
const and = (t: string) => t.replace('&', 'and');

function monthsHtml(c: PersonalYearCampaign, n: PersonalYearNumber): string {
  return `<ol class="py-months" aria-label="Personal Months in ${c.year} for Personal Year ${n}">${MONTH_NAMES.map((m, i) => {
    const pm = personalMonth(n, i + 1);
    return `<li><span class="py-month-name">${m} ${c.year}</span><span class="py-month-num" aria-label="Personal Month ${pm}">${pm}</span><span class="py-month-text">${esc(PERSONAL_MONTH_EN[pm])}</span></li>`;
  }).join('')}</ol>`;
}

function yearsHtml(c: PersonalYearCampaign): string {
  return `<ul class="py-years">${PERSONAL_YEAR_NUMBERS.map((n) => {
    const k = card(n);
    return `<li><a href="${personalYearPath(c, n)}"><span class="py-year-num">${n}</span><span class="py-year-title">Personal Year ${n}: ${esc(and(k.title))}</span><span class="py-year-line">${esc(k.themes.join(' · '))}</span><span class="py-year-line">${esc(PERSONAL_YEAR[n])}</span></a></li>`;
  }).join('')}</ul>`;
}

function monthTableHtml(c: PersonalYearCampaign): string {
  const head = MONTH_NAMES.map((m) => `<th scope="col"><abbr title="${m}">${m.slice(0, 3)}</abbr></th>`).join('');
  const rows = PERSONAL_YEAR_NUMBERS.map(
    (n) => `<tr><th scope="row"><a href="${personalYearPath(c, n)}">Personal Year ${n}</a></th>${MONTH_NAMES.map((_, i) => `<td>${personalMonth(n, i + 1)}</td>`).join('')}</tr>`,
  ).join('');
  return `<div class="py-table" role="region" aria-label="Personal Months in ${c.year}, by Personal Year" tabindex="0"><table><caption>Personal Month for each month of ${c.year}, by Personal Year</caption><thead><tr><th scope="col">Personal Year</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function cycleHtml(c: PersonalYearCampaign, n: PersonalYearNumber): string {
  const prev = (n === 1 ? 9 : n - 1) as PersonalYearNumber;
  const next = (n === 9 ? 1 : n + 1) as PersonalYearNumber;
  return `<nav class="py-cyclenav" aria-label="The nine Personal Years">
<div class="py-nav"><a href="${personalYearPath(c, prev)}" rel="prev">‹ Personal Year ${prev}: ${esc(and(card(prev).title))}</a><a href="${personalYearPath(c, next)}" rel="next">Personal Year ${next}: ${esc(and(card(next).title))} ›</a></div>
<ul class="py-nine">${PERSONAL_YEAR_NUMBERS.map((k) => (k === n ? `<li><span aria-current="page" aria-label="Personal Year ${k}, this page">${k}</span></li>` : `<li><a href="${personalYearPath(c, k)}" aria-label="Personal Year ${k}">${k}</a></li>`)).join('')}</ul>
<p><a href="${landingPath(c)}">All nine Personal Years in ${c.year}</a></p>
</nav>`;
}

const WORKSHEET = `<div class="py-worksheet-actions py-noprint"><button type="button" class="btn btn-gold" data-py-print>Print the worksheet</button>
<p class="py-muted">This opens your browser's print window, where most browsers also offer to save the page as a PDF. The worksheet prints the prompts on this page with space to write. Nothing you write is seen by Celestial Atlas.</p></div>`;

function jsonLd(data: unknown) {
  return `<script type="application/ld+json">${json(data)}</script>`;
}

/**
 * A campaign's pages: the hub, its landing page, nine number pages, monthly guide, reflection page and
 * the calculator. The hub and the calculator belong to the site, not to one year: they take their
 * text and published state from `current` (the current campaign).
 */
function specsFor(c: PersonalYearCampaign, current: PersonalYearCampaign): Spec[] {
  const p = c.published;
  return [
    { kind: 'hub', path: HUB_PATH, file: 'numerology.html', source: 'numerology.md', published: current.published.hub, crumb: 'Numerology' },
    { kind: 'landing', path: landingPath(c), file: `numerology/${c.year}.html`, source: 'landing.md', published: p.landing, crumb: String(c.year) },
    ...PERSONAL_YEAR_NUMBERS.map((n): Spec => ({
      kind: 'number', n, path: personalYearPath(c, n), file: `numerology/${c.year}/personal-year-${n}.html`, source: `personal-year-${n}.md`, published: p.numbers[n], crumb: `Personal Year ${n}`,
    })),
    { kind: 'monthly', path: monthlyPath(c), file: `numerology/${c.year}/monthly-guide.html`, source: 'monthly-guide.md', published: p.monthly, crumb: 'Monthly guide' },
    { kind: 'reflection', path: reflectionPath(c), file: `numerology/${c.year}/reflection.html`, source: 'reflection.md', published: p.reflection, crumb: 'Reflection' },
    { kind: 'calculator', path: CALCULATOR_PATH, file: 'personal-year-calculator.html', source: null, published: current.published.calculator, crumb: 'Personal Year Calculator' },
  ];
}

const isShared = (s: Spec) => s.kind === 'hub' || s.kind === 'calculator';

/**
 * Every campaign page of every year, for the build. The first campaign in `campaigns` is the current
 * one: it supplies the hub and the calculator, written once. Every year's own pages are written, so a
 * year keeps its addresses after the next year becomes current. Links are checked against the pages
 * of all years.
 */
export function allPersonalYearPages(
  page: PageFn,
  script: string,
  opts: { campaigns?: readonly PersonalYearCampaign[]; contentDirFor?: (year: number) => string; resolve?: (id: string) => string | null } = {},
): PersonalYearPage[] {
  const campaigns = opts.campaigns ?? CAMPAIGNS;
  if (!campaigns.length) return [];
  if (new Set(campaigns.map((c) => c.year)).size !== campaigns.length) throw new Error('Two Personal Year campaigns share a year');
  const current = campaigns[0];
  const status = new Map<string, Published>();
  for (const c of campaigns) for (const s of specsFor(c, current)) status.set(s.path, s.published);
  const out = campaigns.flatMap((c) =>
    personalYearPages(page, script, {
      campaign: c, current, status, shared: c === current, resolve: opts.resolve,
      contentDir: (opts.contentDirFor ?? contentDirFor)(c.year),
    }),
  );
  const files = out.map((p) => p.file);
  if (new Set(files).size !== files.length) throw new Error('Two Personal Year pages would be written to the same file');
  return out;
}

/** One campaign's pages. `script` is the compiled calculator's address. The build uses allPersonalYearPages. */
export function personalYearPages(
  page: PageFn,
  script: string,
  opts: {
    campaign?: PersonalYearCampaign;
    /** The current campaign, which supplies the hub and calculator. Defaults to `campaign`. */
    current?: PersonalYearCampaign;
    /** Write the hub and the calculator (default true). Older years leave them to the current year. */
    shared?: boolean;
    /** Published state of every campaign page, for links. Defaults to this campaign's pages. */
    status?: ReadonlyMap<string, Published>;
    contentDir?: string;
    resolve?: (id: string) => string | null;
  } = {},
): PersonalYearPage[] {
  const c = opts.campaign ?? CURRENT_CAMPAIGN;
  const dir = opts.contentDir ?? contentDirFor(c.year);
  const resolve = opts.resolve ?? (() => null);
  const allSpecs = specsFor(c, opts.current ?? c);
  const specs = opts.shared === false ? allSpecs.filter((s) => !isShared(s)) : allSpecs;
  const status = opts.status ?? new Map(allSpecs.map((s) => [s.path, s.published] as const));
  const hub = allSpecs[0], landing = allSpecs[1];

  return specs.map((s): PersonalYearPage => {
    const content: { meta: Meta; body: string } =
      s.source === null
        ? {
            meta: {
              status: 'code',
              title: 'Personal Year Calculator | Celestial Atlas',
              description: `Calculate your numerology Personal Year for ${c.year} or another year from your birth month and day, with your twelve Personal Months and the working shown.`,
              heading: 'Personal Year Calculator',
              lead: 'In numerology, your Personal Year is a number from 1 to 9 for each calendar year, worked out from your birth month and day and the year itself. Each number is traditionally associated with a different theme, offered for reflection rather than prediction.',
            },
            body: '{{calculator}}\n',
          }
        : readContent(path.join(dir, s.source));
    const { meta } = content;
    const url = `${SITE}${s.path}`;

    // The body: Markdown between placeholders, each placeholder replaced by its live part.
    const parts: string[] = [];
    let chunk: string[] = [];
    let calculators = 0;
    const flush = () => {
      if (chunk.join('').trim()) parts.push(renderMarkdown(chunk.join('\n'), { resolve }).html);
      chunk = [];
    };
    for (const line of content.body.split('\n')) {
      const ph = PLACEHOLDER.exec(line.trim());
      if (!ph) { chunk.push(line); continue; }
      flush();
      const name = ph[1];
      if (!ALLOWED[s.kind].includes(name)) throw new Error(`${s.source}: {{${name}}} is not available on this page`);
      if (name === 'calculator') { calculators++; parts.push(calculatorHtml(c, s.kind === 'calculator' ? [c.year - 1, c.year, c.year + 1] : [c.year])); }
      else if (name === 'months') parts.push(monthsHtml(c, s.n!));
      else if (name === 'cycle') parts.push(cycleHtml(c, s.n!));
      else if (name === 'years') parts.push(yearsHtml(c));
      else if (name === 'month-table') parts.push(monthTableHtml(c));
      else if (name === 'worksheet') parts.push(WORKSHEET);
    }
    flush();
    if (calculators > 1) throw new Error(`${s.source}: only one {{calculator}} per page`);

    // Breadcrumbs: Home › Numerology › year › page.
    const trail: { name: string; path: string }[] = [{ name: 'Home', path: '/' }];
    if (s.kind !== 'hub') trail.push({ name: hub.crumb, path: hub.path });
    if (s.kind === 'number' || s.kind === 'monthly' || s.kind === 'reflection') trail.push({ name: landing.crumb, path: landing.path });
    trail.push({ name: s.crumb, path: s.path });

    let body = `<div class="py py-doc${s.kind === 'reflection' ? ' py-reflection' : ''}">
<nav class="py-crumbs" aria-label="Breadcrumb"><ol>${trail.map((t, i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(t.name)}</li>` : `<li><a href="${t.path}">${esc(t.name)}</a></li>`)).join('')}</ol></nav>
${s.published ? '' : '<p class="py-draft" role="note">Draft for editorial review. This page is not published: search engines are asked not to index it, and the site does not link to it.</p>\n'}<span class="pill">Numerology${s.kind === 'hub' || s.kind === 'calculator' ? '' : ` · ${c.year}`}</span>
<h1>${esc(meta.heading)}</h1>
<p class="lead">${esc(meta.lead)}</p>
${calculators && s.kind !== 'calculator' && s.kind !== 'landing' ? '<p class="py-jump py-noprint">Not sure of your number? <a href="#py-calc-title">Calculate your Personal Year</a>.</p>\n' : ''}${parts.join('\n')}
</div>`;

    // A published page links only to published campaign pages; a draft links to everything, for review.
    body = body.replace(/<a href="(\/[^"#?]*)([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g, (all, target: string, _rest, _attrs, inner: string) => {
      const t = status.get(target);
      return t === undefined || t || !s.published ? all : `<span>${inner}</span>`;
    });
    body = body.replace(/\{Unverified\}/g, '<mark class="py-unverified">{Unverified}</mark>');

    const faq = faqOf(content.body);
    const image = s.n ? cardPath(c, s.n, 'landscape') : `/api/og/personal-year?year=${c.year}&format=landscape`;
    const imageAlt = s.n ? cardAlt(c.year, s.n).replace(/^Celestial Atlas card: my /, `Celestial Atlas card: `) : `Celestial Atlas: Discover your ${c.year} Personal Year`;
    const dated = s.published ? { datePublished: s.published, dateModified: meta.updated ?? s.published } : {};
    const org = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Celestial Atlas', url: `${SITE}/`, logo: `${SITE}/icon-512.png` };
    const graph: unknown[] = [
      org,
      {
        '@type': 'WebPage', '@id': url, url, name: meta.title, description: meta.description, inLanguage: 'en',
        isPartOf: { '@type': 'WebSite', name: 'Celestial Atlas', url: `${SITE}/` }, breadcrumb: { '@id': `${url}#breadcrumb` },
        primaryImageOfPage: `${SITE}${image}`, ...dated,
      },
      {
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${SITE}${t.path === '/' ? '/' : t.path}` })),
      },
    ];
    if (s.kind === 'number' || s.kind === 'monthly' || s.kind === 'reflection' || s.kind === 'hub') {
      graph.push({
        '@type': 'Article', headline: meta.heading, description: meta.description, url, mainEntityOfPage: { '@id': url }, image: `${SITE}${image}`,
        inLanguage: 'en', author: { '@id': org['@id'] }, publisher: { '@id': org['@id'] }, ...dated,
      });
    }
    if (calculators) {
      graph.push({ '@type': 'WebApplication', name: 'Celestial Atlas Personal Year Calculator', url: `${SITE}${CALCULATOR_PATH}`, applicationCategory: 'LifestyleApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true });
    }
    if (faq.length) {
      graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    }

    const headHtml = `<link rel="canonical" href="${url}" />
${s.published ? '' : '<meta name="robots" content="noindex, nofollow" />\n'}<meta property="og:url" content="${url}" />
<meta property="og:site_name" content="Celestial Atlas" />
<meta property="og:locale" content="en_US" />
<meta property="og:image" content="${esc(SITE + image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(imageAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(meta.title)}" />
<meta name="twitter:description" content="${esc(meta.description)}" />
<meta name="twitter:image" content="${esc(SITE + image)}" />
<meta name="twitter:image:alt" content="${esc(imageAlt)}" />
${s.published && s.kind !== 'calculator' && s.kind !== 'landing' ? `<meta property="article:published_time" content="${s.published}" />\n` : ''}${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}
<script type="module" src="${script}"></script>
${PY_STYLE}
`;
    const article = s.kind === 'number' || s.kind === 'monthly' || s.kind === 'reflection';
    return {
      file: s.file,
      path: s.path,
      published: s.published,
      title: meta.title,
      description: meta.description,
      lastModified: s.published ? (meta.updated ?? s.published) : null,
      html: page(meta.title, meta.description, body, headHtml, true, { type: article ? 'article' : 'website' }),
    };
  });
}
