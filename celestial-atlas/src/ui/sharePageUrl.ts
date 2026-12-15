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

/** The link shared with a daily or weekly horoscope: sign, period, day (the week's Monday for weekly) and language. */
export function horoscopeShareUrl(sign: string, period: 'daily' | 'weekly', day: string, locale: string): string {
  const q = new URLSearchParams({ sign, period, d: day, lang: locale });
  return `${SITE}/horoscope?${q.toString()}`;
}

/** The portrait (1000 × 1500) horoscope card, for Pinterest. */
export function horoscopePortraitUrl(sign: string, period: 'daily' | 'weekly', day: string, locale: string): string {
  const q = new URLSearchParams({ sign, period, d: day, lang: locale, format: 'portrait' });
  return `${SITE}/api/og/horoscope?${q.toString()}`;
}

/** The Monday of `date`'s week (as the engine counts weeks), as a local YYYY-MM-DD. */
export function weekStart(date: Date): string {
  const d = new Date(date);
  d.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDate(d.toISOString());
}
