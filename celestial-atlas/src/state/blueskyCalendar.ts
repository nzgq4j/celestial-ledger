// Helpers for the Bluesky posting calendar (screens/BlueskyCalendar.tsx). Days are UTC, as the
// server plans them.
import type { BlueskyPost } from '../platform/bluesky';
import { SIGN_GLYPHS, SIGN_SLUGS } from '../ui/signArt';

export const STATUS_NAMES: Record<BlueskyPost['status'], string> = {
  planned: 'Planned', posting: 'Posting', posted: 'Posted', failed: 'Failed', missed: 'Missed', skipped: 'Skipped',
};

export const signName = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1);
export const glyph = (slug: string) => SIGN_GLYPHS[SIGN_SLUGS.indexOf(slug as (typeof SIGN_SLUGS)[number])] ?? '•';

/** "2026-12" → the first and last UTC day of that month, as YYYY-MM-DD. */
export function monthRange(month: string): { from: string; to: string; days: number; firstWeekday: number } {
  const [y, m] = month.split('-').map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const firstWeekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  return { from: `${month}-01`, to: `${month}-${String(days).padStart(2, '0')}`, days, firstWeekday };
}

/** The month before or after "YYYY-MM". */
export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

export const monthName = (month: string) =>
  new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const dayTitle = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

