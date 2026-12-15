import { BADGE_IDS } from '../state/badges';

export const SHARE_PAGE_PATH = '/m/share/badge';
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

/** The share page for a badge, opened in Chrome from the app. Holds no personal data. */
export function sharePageUrl(ref: string, earnedAt: string, locale: string): string {
  const q = new URLSearchParams({ b: ref, d: localDate(earnedAt), lang: locale });
  return `${SITE}${SHARE_PAGE_PATH}?${q.toString()}`;
}
