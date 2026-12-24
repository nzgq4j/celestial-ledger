// When and for whom the app promotes the Personal Year campaign (Stage 3). Pure functions, so the
// dates and the number can be tested without the app.
import { personalYear, validBirthMonthDay } from '../engine/cycles.ts';
import { isPersonalYearNumber, personalYearPath, type PersonalYearCampaign, type PersonalYearNumber } from './personalYear.ts';

/** A local calendar date as YYYY-MM-DD. */
const localIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** True on the campaign's promotion days (inclusive, in the member's local time). */
export function promotionActive(c: PersonalYearCampaign, now: Date): boolean {
  if (!c.promotion.featured) return false;
  const today = localIso(now);
  return today >= c.promotion.start && today <= c.promotion.end;
}

/** The campaign year's Personal Year for a birth date (YYYY-MM-DD), or null if the date is not usable. */
export function campaignNumber(c: PersonalYearCampaign, birthDate: string | null | undefined): PersonalYearNumber | null {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(birthDate ?? '');
  if (!m) return null;
  const month = Number(m[1]), day = Number(m[2]);
  if (!validBirthMonthDay(month, day)) return null;
  const n = personalYear(month, day, c.year);
  return isPersonalYearNumber(n) ? n : null;
}

/** The website page for a number, once it is published; otherwise null, so the app does not link to a draft. */
export function publishedNumberPath(c: PersonalYearCampaign, n: PersonalYearNumber): string | null {
  return c.published.numbers[n] ? personalYearPath(c, n) : null;
}

/** A month (YYYY-MM) for the Energy Calendar, from a link such as /m/today?energy=2027-03; null if absent or malformed. */
export function energyMonthParam(search: string): string | null {
  const v = new URLSearchParams(search).get('energy');
  if (!v || !/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return null;
  const y = Number(v.slice(0, 4));
  return y >= 1900 && y <= 2100 ? v : null;
}

/** The app address that opens the Energy Calendar at a month. */
export const energyMonthHref = (month: string) => `/m/today?energy=${month}`;
