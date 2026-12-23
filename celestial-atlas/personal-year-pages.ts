// Static pages for the Personal Year campaign, written by prerender.ts. Stage 1 builds the
// calculator page; Stage 2 adds the landing page, the nine Personal Year pages, the monthly
// guide and the reflection page. A page that its campaign configuration does not mark as
// published is still written (so it can be reviewed at its address), with noindex, and is left
// out of the sitemap and the site's links.
import { PERSONAL_MONTH_EN, PERSONAL_YEAR } from './src/engine/cycleText.ts';
import { CALCULATOR_PATH, CURRENT_CAMPAIGN, SITE, type PersonalYearCampaign } from './src/campaigns/personalYear.ts';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

type PageFn = (title: string, description: string, body: string, head?: string, wide?: boolean) => string;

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
.py-cycle{list-style:none;padding:0;margin:0 0 24px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.py-cycle li{border:1px solid var(--line);border-radius:16px;padding:12px;text-align:center;display:flex;flex-direction:column;gap:2px}
.py-cycle li[aria-current]{border-color:var(--gold);background:rgb(255 181 71/.08)}
.py-cycle-year{font-size:13px;color:var(--muted)}
.py-cycle-num{font:800 30px/1.1 var(--ui);color:var(--ink)}
.py-cycle-title{font-size:13px;color:var(--body)}
.py-months{list-style:none;padding:0;margin:0 0 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.py-months li{border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:grid;grid-template-columns:1fr auto;gap:2px 10px}
.py-month-name{font-weight:600;color:var(--ink)}
.py-month-num{font:800 22px/1 var(--ui);color:var(--gold-bright);grid-row:span 2;align-self:center}
.py-month-text{font-size:14px;color:var(--body)}
.py-method{border:1px solid var(--line);border-radius:16px;padding:14px 18px;margin:0 0 28px}
.py-method summary{cursor:pointer;color:var(--ink);font-weight:600}
.py-method ol{padding-left:20px}
.py-share{border-top:1px solid var(--line);padding-top:8px}
.py-figure{margin:12px 0 16px;max-width:420px}
.py-card{width:100%;height:auto;border-radius:16px;border:1px solid var(--line)}
.py-share select{max-width:320px;margin:6px 0 14px}
.py-muted{color:var(--muted);font-size:14px}
.py-status{color:var(--teal);min-height:1.4em}
@media (max-width:520px){.py{padding:24px 16px 56px}.py-calc{padding:18px}.py-cycle{gap:6px}.py-cycle li{padding:10px 6px}.py .actions .btn{width:100%}}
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
  /** Output file under dist/, e.g. personal-year-calculator.html */
  file: string;
  path: string;
  html: string;
  published: boolean;
}

function head(path: string, published: boolean, script: string, image: string, imageAlt: string): string {
  return `<link rel="canonical" href="${SITE}${path}" />
${published ? '' : '<meta name="robots" content="noindex, nofollow" />\n'}<meta property="og:url" content="${SITE}${path}" />
<meta property="og:image" content="${esc(SITE + image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(imageAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<script type="module" src="${script}"></script>
${PY_STYLE}
`;
}

/** Every campaign page to write. `script` is the compiled calculator's address. */
export function personalYearPages(page: PageFn, script: string, c: PersonalYearCampaign = CURRENT_CAMPAIGN): PersonalYearPage[] {
  const published = c.published.calculator;
  const title = 'Personal Year Calculator | Celestial Atlas';
  const description = `Calculate your numerology Personal Year for ${c.year} or another year from your birth month and day, with your twelve Personal Months and the working shown.`;
  const body = `<div class="py">
<span class="pill">Numerology</span>
<h1>Personal Year Calculator</h1>
<p class="lead">In numerology, your Personal Year is a number from 1 to 9 for each calendar year, worked out from your birth month and day and the year itself. Each number is traditionally associated with a different theme, offered for reflection rather than prediction.</p>
${calculatorHtml(c, [c.year - 1, c.year, c.year + 1])}
</div>`;
  return [
    {
      file: 'personal-year-calculator.html',
      path: CALCULATOR_PATH,
      published,
      html: page(title, description, body, head(CALCULATOR_PATH, published, script, `/api/og/personal-year?year=${c.year}&format=landscape`, `Celestial Atlas Personal Year card for ${c.year}`), true),
    },
  ];
}
