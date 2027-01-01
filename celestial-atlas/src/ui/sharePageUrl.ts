import { BADGE_IDS } from '../state/badges';

/** The badge's public page; its preview image on social sites is the server-rendered card. */
export const SHARE_PAGE_PATH = '/badge';
const SITE = 'https://www.celestialatlas.app';

/** A badge reference on the share page: a starter badge id, or "event:<id>". */
export function isShareRef(ref: string): boolean {
  return (BADGE_IDS as readonly string[]).includes(ref) || /^event:[a-z][a-z0-9_]{1,39}$/.test(ref);
}

/** The member's local date (YYYY-MM-DD) of an ISO time. */
export function localDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The link shared with a badge card. Holds no personal data: the badge, the date earned and the language. */
export function sharePageUrl(ref: string, earnedAt: string, locale: string): string {
  const q = new URLSearchParams({ b: ref, d: localDate(earnedAt), lang: locale });
  return `${SITE}${SHARE_PAGE_PATH}?${q.toString()}`;
}

/** The badge card rendered on the server (1200 × 630), for Pinterest. */
export function badgeImageUrl(ref: string, earnedAt: string, locale: string): string {
  const q = new URLSearchParams({ b: ref, d: localDate(earnedAt), lang: locale });
  return `${SITE}/api/og/badge?${q.toString()}`;
}

/** A horoscope link's query: sign, period, day (the week's Monday for weekly), for daily readings the Moon's sign (0–11, which the overview mentions), and language. */
function horoscopeQuery(sign: string, period: 'daily' | 'weekly', day: string, moon: number, locale: string): URLSearchParams {
  const q = new URLSearchParams({ sign, period, d: day });
  if (period === 'daily') q.set('m', String(moon));
  q.set('lang', locale);
  return q;
}

/** The link shared with a daily or weekly horoscope. Its preview on social sites is the whole reading. */
export function horoscopeShareUrl(sign: string, period: 'daily' | 'weekly', day: string, moon: number, locale: string): string {
  return `${SITE}/horoscope?${horoscopeQuery(sign, period, day, moon, locale).toString()}`;
}

/** The portrait (1000 × 1500) horoscope card, for Pinterest. */
export function horoscopePortraitUrl(sign: string, period: 'daily' | 'weekly', day: string, moon: number, locale: string): string {
  const q = horoscopeQuery(sign, period, day, moon, locale);
  q.set('format', 'portrait');
  return `${SITE}/api/og/horoscope?${q.toString()}`;
}

/** The Monday of `date`'s week (as the engine counts weeks), as a local YYYY-MM-DD. */
export function weekStart(date: Date): string {
  const d = new Date(date);
  d.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDate(d.toISOString());
}

/** Drawn cards in a link: ids in order, "r" added for reversed (card ids end in a digit). */
export function encodeTarotCards(cards: { id: string; reversed: boolean }[]): string {
  return cards.map(c => `${c.id}${c.reversed ? 'r' : ''}`).join(',');
}

/** The link shared with a tarot reading: spread, deck, the drawn cards and language. No question or personal data. */
export function tarotShareUrl(spread: string, deck: string, cards: { id: string; reversed: boolean }[], locale: string, format?: 'portrait'): string {
  const q = new URLSearchParams({ spread, deck, cards: encodeTarotCards(cards), lang: locale });
  if (format) { q.set('format', format); return `${SITE}/api/og/tarot?${q.toString()}`; }
  return `${SITE}/tarot?${q.toString()}`;
}

/**
 * What a shared numbers link names: one core number, today's cycles, a day's lucky numbers, or two Life Paths compared.
 * Only the numbers go in the link, never a name or birth date.
 */
export type NumbersShare =
  | { type: 'lifePath' | 'expression' | 'soulUrge' | 'personality' | 'birthday'; n: number }
  | { type: 'cycles'; year: number; month: number; day: number; date: string }
  | { type: 'lucky'; values: number[]; date: string }
  | { type: 'compat'; a: number; b: number };

/** The query string of a numbers link (also the preview image's). */
export function numbersQuery(share: NumbersShare, locale: string): URLSearchParams {
  const q = new URLSearchParams({ type: share.type });
  if (share.type === 'cycles') { q.set('y', String(share.year)); q.set('m', String(share.month)); q.set('d', String(share.day)); q.set('date', share.date); }
  else if (share.type === 'lucky') { q.set('v', share.values.join('-')); q.set('date', share.date); }
  else if (share.type === 'compat') { q.set('a', String(share.a)); q.set('b', String(share.b)); }
  else q.set('n', String(share.n));
  q.set('lang', locale);
  return q;
}

/** The link shared with numbers; with `format`, the portrait preview card (for Pinterest). */
export function numbersShareUrl(share: NumbersShare, locale: string, format?: 'portrait'): string {
  const q = numbersQuery(share, locale);
  if (format) { q.set('format', format); return `${SITE}/api/og/numbers?${q.toString()}`; }
  return `${SITE}/numbers?${q.toString()}`;
}

/**
 * The link shared with an answer from Ask the Atlas: the answer's number (from 1) and the language.
 * The question is never written down, so there is nothing of it to share.
 */
export function askShareUrl(answer: number, locale: string, format?: 'portrait'): string {
  const q = new URLSearchParams({ a: String(answer + 1), lang: locale });
  if (format) { q.set('format', format); return `${SITE}/api/og/ask?${q.toString()}`; }
  return `${SITE}/ask?${q.toString()}`;
}
