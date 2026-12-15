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
