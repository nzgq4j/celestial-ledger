// The Personal Year calculator on the website's static pages. Compiled by the Vite build as its
// own small entry (vite.config.ts "pycalc") and loaded only by pages that contain a calculator.
// All arithmetic comes from engine/cycles.ts, the module the app itself uses.
//
// Privacy: the birth month and day stay in this page. Nothing is written to the address bar,
// storage, cookies or the server; share links and card images carry the Personal Year number
// and the campaign year only. A birth date already saved by the web app on this device
// (localStorage, read only) can fill the form.
import { digitSum, personalMonth, personalYear, personalYearSteps, validBirthMonthDay } from '../engine/cycles';
import { CAMPAIGNS, CARD_FORMATS, cardPath, isPersonalYearNumber, shareUrl, type CardFormat, type PersonalYearNumber } from './personalYear';
import { PERSONAL_YEAR_CARDS, cardAlt, shareTexts } from './personalYearContent';
import { countEvent, playUrl } from './measure';
import { energyMonthHref, promotionActive } from './promotion';

/** Text the page provides from the app's content packs (English). */
interface PageData {
  year: number;
  years: number[];
  /** PERSONAL_YEAR: the app's text for each Personal Year. */
  lines: Record<string, string>;
  /** The app's Personal Month themes. */
  months: Record<string, string>;
  monthNames: string[];
}

const $ = <T extends HTMLElement>(root: ParentNode, sel: string) => root.querySelector(sel) as T | null;
const h = (tag: string, attrs: Record<string, string> = {}, ...kids: (Node | string)[]) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kids) e.append(k);
  return e;
};

/** The reduction written out: 29 → 2 + 9 = 11 → 1 + 1 = 2. */
export function chain(n: number): string {
  const parts = [String(n)];
  while (n > 9) {
    const next = digitSum(n);
    parts.push(`${String(n).split('').join(' + ')} = ${next}`);
    n = next;
  }
  return parts.join(' → ');
}

/** A birth date saved by the web app on this device, if any (read only). */
function savedBirthDate(): { month: number; day: number } | null {
  try {
    const raw = localStorage.getItem('CapacitorStorage.atlas_profile');
    const date = raw ? (JSON.parse(raw) as { date?: unknown }).date : null;
    const m = typeof date === 'string' ? /^\d{4}-(\d{2})-(\d{2})$/.exec(date) : null;
    if (!m) return null;
    const month = Number(m[1]);
    const day = Number(m[2]);
    return validBirthMonthDay(month, day) ? { month, day } : null;
  } catch {
    return null;
  }
}

type CapBridge = {
  PluginHeaders?: { name: string }[];
  nativePromise?: (plugin: string, method: string, options: unknown) => Promise<unknown>;
};
/** The Android app's own share plugin, when this page is open inside the app. */
function nativeShareCard(): CapBridge['nativePromise'] | null {
  const cap = (window as unknown as { Capacitor?: CapBridge }).Capacitor;
  if (!cap?.nativePromise || !cap.PluginHeaders?.some((p) => p.name === 'ShareCard')) return null;
  return cap.nativePromise.bind(cap);
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(r.error ?? new Error('read failed'));
    r.readAsDataURL(blob);
  });
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' }) as HTMLTextAreaElement;
    t.value = text;
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
}

function sharePanel(year: number, n: PersonalYearNumber, status: HTMLElement): HTMLElement {
  const campaign = CAMPAIGNS.find((c) => c.year === year);
  if (!campaign) return h('p', { class: 'py-muted' }, `Share cards are available for ${CAMPAIGNS.map((c) => c.year).join(', ')}.`);
  const link = shareUrl(campaign, n);
  const tag = campaign.campaignTag;
  const texts = shareTexts(year, n);
  let format: CardFormat = 'square';
  const img = h('img', { src: cardPath(campaign, n, format), alt: cardAlt(year, n), width: '1080', height: '1080', loading: 'lazy', class: 'py-card' }) as HTMLImageElement;
  const select = h('select', { id: 'py-format' }) as HTMLSelectElement;
  for (const [key, f] of Object.entries(CARD_FORMATS)) select.append(h('option', { value: key }, f.label));
  select.addEventListener('change', () => {
    format = select.value as CardFormat;
    const f = CARD_FORMATS[format];
    img.width = f.w;
    img.height = f.h;
    img.src = cardPath(campaign, n, format);
  });
  const say = (msg: string) => { status.textContent = msg; };
  const fetchCard = async () => {
    const res = await fetch(cardPath(campaign, n, format));
    if (!res.ok) throw new Error(String(res.status));
    return res.blob();
  };
  const filename = () => `celestial-atlas-${year}-personal-year-${n}-${format}.png`;

  const shareBtn = h('button', { type: 'button', class: 'btn btn-gold' }, 'Share my Personal Year');
  shareBtn.addEventListener('click', () => countEvent(tag, 'share_click'));
  shareBtn.addEventListener('click', async () => {
    try {
      const blob = await fetchCard();
      const file = new File([blob], filename(), { type: 'image/png' });
      const data = { title: `My ${year} Personal Year`, text: texts.general, url: link };
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({ ...data, files: [file] });
        return say('Shared.');
      }
      const native = nativeShareCard();
      if (native) {
        await native('ShareCard', 'share', { base64: await toBase64(blob), filename: filename(), text: `${texts.general} ${link}`, title: data.title });
        return say('Shared.');
      }
      if (typeof navigator.share === 'function') {
        await navigator.share(data);
        return say('Shared.');
      }
      say((await copy(`${texts.general} ${link}`)) ? 'Sharing is not available here, so the text and link were copied.' : 'Sharing is not available here.');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') say('The card could not be shared. Try downloading it instead.');
    }
  });
  const downloadBtn = h('button', { type: 'button', class: 'btn btn-line' }, 'Download card (PNG)');
  downloadBtn.addEventListener('click', () => countEvent(tag, 'download_click'));
  downloadBtn.addEventListener('click', async () => {
    try {
      const url = URL.createObjectURL(await fetchCard());
      const a = h('a', { href: url, download: filename() });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      say('Card downloaded.');
    } catch {
      say('The card could not be downloaded.');
    }
  });
  const copyBtn = h('button', { type: 'button', class: 'btn btn-line' }, 'Copy link');
  copyBtn.addEventListener('click', () => countEvent(tag, 'copy_click'));
  copyBtn.addEventListener('click', async () => say((await copy(link)) ? 'Link copied.' : 'The link could not be copied.'));

  return h('div', { class: 'py-share' },
    h('h3', {}, 'Share your Personal Year'),
    h('p', { class: 'py-muted' }, 'The card and link show your Personal Year number only: never your birth date.'),
    h('figure', { class: 'py-figure' }, img),
    h('label', { for: 'py-format', class: 'py-label' }, 'Card size'),
    select,
    h('div', { class: 'actions' }, shareBtn, downloadBtn, copyBtn),
    h('p', { class: 'py-muted' }, `Suggested text: “${texts.general}”`),
  );
}

/** The campaign for a year the calculator offers; the current campaign for the other years. */
const campaignFor = (year: number) => CAMPAIGNS.find((c) => c.year === year) ?? CAMPAIGNS[0];
const tagFor = (year: number) => campaignFor(year).campaignTag;

/** The campaign's Play custom listing, only while its promotion runs (the listing describes the app card). */
export const listingFor = (year: number, now: Date = new Date()) => {
  const c = campaignFor(year);
  return c.playListing && promotionActive(c, now) ? c.playListing : null;
};

/** Where to keep the year: Google Play, or the web app's Energy Calendar at January. Not shown inside the Android app. */
function appPanel(year: number, tag: string): HTMLElement | null {
  if (nativeShareCard()) return null;
  const play = h('a', { class: 'btn btn-gold', href: playUrl(tag, 'calculator', listingFor(year)), rel: 'noopener' }, 'Get Celestial Atlas on Google Play');
  const web = h('a', { class: 'btn btn-line', href: energyMonthHref(`${year}-01`) }, 'Open the web app');
  play.addEventListener('click', () => countEvent(tag, 'play_click'));
  web.addEventListener('click', () => countEvent(tag, 'webapp_click'));
  return h('section', { class: 'py-app', 'aria-labelledby': 'py-app-heading' },
    h('h3', { id: 'py-app-heading' }, `Keep ${year} with you`),
    h('p', {}, 'Celestial Atlas is free on Android and in your browser. Add your birth date and the Numbers screen shows your Personal Year, Month and Day, and the Energy Calendar shows the numbers for each day. With a free account you can save reflections to a private journal.'),
    h('div', { class: 'actions' }, play, web));
}

function renderResult(out: HTMLElement, data: PageData, month: number, day: number, year: number): void {
  const steps = personalYearSteps(month, day, year);
  const n = steps.personalYear as PersonalYearNumber;
  const card = PERSONAL_YEAR_CARDS[n];
  const status = h('p', { class: 'py-status', role: 'status', 'aria-live': 'polite' });
  const heading = h('h2', { tabindex: '-1', id: 'py-result-heading' }, `Your ${year} Personal Year is ${n}`);

  const neighbours = h('ol', { class: 'py-cycle' });
  for (const y of [year - 1, year, year + 1]) {
    const p = personalYear(month, day, y) as PersonalYearNumber;
    neighbours.append(h('li', y === year ? { 'aria-current': 'true' } : {},
      h('span', { class: 'py-cycle-year' }, String(y)),
      h('span', { class: 'py-cycle-num' }, String(p)),
      h('span', { class: 'py-cycle-title' }, PERSONAL_YEAR_CARDS[p].title)));
  }

  const months = h('ol', { class: 'py-months' });
  data.monthNames.forEach((name, i) => {
    const pm = personalMonth(n, i + 1);
    months.append(h('li', {},
      h('span', { class: 'py-month-name' }, name),
      h('span', { class: 'py-month-num', 'aria-label': `Personal Month ${pm}` }, String(pm)),
      h('span', { class: 'py-month-text' }, data.months[String(pm)] ?? '')));
  });

  const method = h('details', { class: 'py-method' },
    h('summary', {}, 'How your Personal Year was calculated'),
    h('ol', {},
      h('li', {}, `Birth month: ${chain(steps.month.value)}`),
      h('li', {}, `Birth day: ${chain(steps.day.value)}`),
      h('li', {}, `Calendar year: ${chain(steps.year.value)}`),
      h('li', {}, `Add them: ${steps.month.reduced} + ${steps.day.reduced} + ${steps.year.reduced} = ${chain(steps.total)}`)),
    h('p', {}, `Celestial Atlas reduces each annual number, including totals of 11 and 22, to a single digit from 1 to 9, so ${year} is a ${steps.year.reduced} Universal Year here. Your Personal Year runs with the calendar year, from January 1 to December 31. Each Personal Month adds the month's number (January is 1) to your Personal Year, reduced the same way.`));

  out.replaceChildren(
    h('div', { class: 'py-headline' },
      h('p', { class: 'py-eyebrow' }, `Your ${year} Personal Year`),
      h('p', { class: 'py-number', 'aria-hidden': 'true' }, String(n)),
      heading,
      h('p', { class: 'py-title' }, card.title),
      h('p', { class: 'py-themes' }, card.themes.join(' · '))),
    h('p', { class: 'py-lead' }, data.lines[String(n)] ?? ''),
    h('p', { class: 'py-statement' }, card.statement),
    h('h3', {}, 'Your nine-year cycle'),
    neighbours,
    h('h3', {}, `Your Personal Months in ${year}`),
    months,
    method,
    sharePanel(year, n, status),
    status,
    ...[appPanel(year, tagFor(year))].filter((x): x is HTMLElement => x !== null),
    h('p', { class: 'py-muted' }, 'Numerology is a symbolic tradition. These themes are offered for reflection, not as predictions.'),
  );
  out.hidden = false;
  heading.focus();
  countEvent(tagFor(year), 'calculator_result');
}

function mount(root: HTMLElement): void {
  const dataEl = document.getElementById('py-data');
  if (!dataEl) return;
  const data = JSON.parse(dataEl.textContent || '{}') as PageData;
  const form = $<HTMLFormElement>(root, 'form');
  const monthSel = $<HTMLSelectElement>(root, '[name=month]');
  const daySel = $<HTMLSelectElement>(root, '[name=day]');
  const yearSel = $<HTMLSelectElement>(root, '[name=year]');
  const error = $<HTMLElement>(root, '.py-error');
  const note = $<HTMLElement>(root, '.py-note');
  const out = $<HTMLElement>(root, '.py-result');
  if (!form || !monthSel || !daySel || !error || !out) return;

  // Days follow the chosen month; February always offers the 29th (a leap-day birthday).
  const fillDays = () => {
    const month = Number(monthSel.value);
    const max = month ? new Date(Date.UTC(2000, month, 0)).getUTCDate() : 31;
    const keep = Number(daySel.value);
    daySel.replaceChildren(h('option', { value: '' }, 'Day'));
    for (let d = 1; d <= max; d++) daySel.append(h('option', { value: String(d) }, String(d)));
    if (keep && keep <= max) daySel.value = String(keep);
  };
  monthSel.addEventListener('change', fillDays);
  fillDays();

  const calculate = () => {
    const month = Number(monthSel.value);
    const day = Number(daySel.value);
    const year = yearSel ? Number(yearSel.value) : data.year;
    if (!month || !day) {
      error.textContent = !month ? 'Choose your birth month.' : 'Choose your birth day.';
      (!month ? monthSel : daySel).setAttribute('aria-invalid', 'true');
      (!month ? monthSel : daySel).focus();
      return;
    }
    if (!validBirthMonthDay(month, day)) {
      error.textContent = 'That day does not exist in the chosen month.';
      daySel.setAttribute('aria-invalid', 'true');
      daySel.focus();
      return;
    }
    error.textContent = '';
    monthSel.removeAttribute('aria-invalid');
    daySel.removeAttribute('aria-invalid');
    renderResult(out, data, month, day, year);
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); calculate(); });

  const saved = savedBirthDate();
  if (saved) {
    monthSel.value = String(saved.month);
    fillDays();
    daySel.value = String(saved.day);
    if (note) {
      note.textContent = 'Filled in from the birth date saved in Celestial Atlas on this device. Change it to try another date; your saved profile stays as it is.';
      note.hidden = false;
    }
    calculate();
  }
}

/** For tests: the numbers a result shows. */
export function resultNumbers(month: number, day: number, year: number) {
  const n = personalYear(month, day, year);
  if (!isPersonalYearNumber(n)) throw new Error('unexpected Personal Year');
  return {
    personalYear: n,
    neighbours: [year - 1, year, year + 1].map((y) => personalYear(month, day, y)),
    months: Array.from({ length: 12 }, (_, i) => personalMonth(n, i + 1)),
  };
}

if (typeof document !== 'undefined') {
  const start = () => {
    document.querySelectorAll<HTMLElement>('[data-py-calculator]').forEach(mount);
    // The reflection page's worksheet: the browser's print window (print styles in personal-year-pages.ts).
    document.querySelectorAll<HTMLButtonElement>('[data-py-print]').forEach((b) => b.addEventListener('click', () => window.print()));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}
