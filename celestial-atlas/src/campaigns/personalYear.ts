// The Personal Year campaign: everything that changes from one year to the next. The website's
// static pages (prerender.ts), the share cards (app/api/og/personal-year) and, from Stage 3, the
// app's promotions read this file. Rollover: docs/campaigns/personal-year/rollover.md (the build
// writes every campaign's pages; the first in CAMPAIGNS is current). A page is indexed and linked
// only when it is marked published here.
import { universalYear } from '../engine/cycles.ts';

/** A publication date (YYYY-MM-DD), or false for a draft. */
export type Published = string | false;

export type PersonalYearNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export const PERSONAL_YEAR_NUMBERS: readonly PersonalYearNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface PersonalYearCampaign {
  year: number;
  /** Calculated from the year with the app's reduction, never typed in. */
  universalYear: number;
  /** utm_campaign on share links and the Play referrer. */
  campaignTag: string;
  /**
   * Each page's publication date (YYYY-MM-DD), set when the owner approves its text; false while it
   * is a draft. A draft is built with noindex, left out of the sitemap and not linked from published
   * pages. The date is the page's datePublished in its structured data.
   */
  published: {
    /** /numerology, the small numerology hub. */
    hub: Published;
    calculator: Published;
    landing: Published;
    numbers: Record<PersonalYearNumber, Published>;
    monthly: Published;
    reflection: Published;
  };
  /** When the app and the home page promote the campaign (inclusive dates). */
  promotion: { start: string; end: string; featured: boolean };
  previous: number | null;
  next: number | null;
  /** True once the nine Personal Year pages are published. Until then share links open the calculator. */
  numberPages: boolean;
  /**
   * The Google Play custom store listing's URL parameter (Play Console › Grow users › Store presence ›
   * Store listings, audience "Unique URL"), or null for none. Campaign Play links add
   * `&listing=<value>` during the promotion dates only. Play shows the main listing when no approved
   * listing has this parameter. Allowed characters (Play): lowercase letters, digits, . - _ ~
   */
  playListing: string | null;
}

export const CAMPAIGN_2027: PersonalYearCampaign = {
  year: 2027,
  universalYear: universalYear(2027),
  campaignTag: 'personal_year_2027',
  // Published 2026-12-24 (owner request "Publish the 2027 campaign pages").
  published: {
    hub: '2026-12-24', calculator: '2026-12-24', landing: '2026-12-24', monthly: '2026-12-24', reflection: '2026-12-24',
    numbers: { 1: '2026-12-24', 2: '2026-12-24', 3: '2026-12-24', 4: '2026-12-24', 5: '2026-12-24', 6: '2026-12-24', 7: '2026-12-24', 8: '2026-12-24', 9: '2026-12-24' },
  },
  promotion: { start: '2026-12-26', end: '2027-03-31', featured: true },
  previous: 2026,
  next: 2028,
  numberPages: true,
  playListing: 'personal-year-2027',
};

/** Every campaign, newest first. The first is the current one. */
export const CAMPAIGNS: readonly PersonalYearCampaign[] = [CAMPAIGN_2027];
export const CURRENT_CAMPAIGN = CAMPAIGNS[0];

export const SITE = 'https://www.celestialatlas.app';

/** The public page a Personal Year links to. It holds the number only: never a birth date. */
export const personalYearPath = (c: PersonalYearCampaign, n: PersonalYearNumber) => `/numerology/${c.year}/personal-year-${n}`;

export const CALCULATOR_PATH = '/personal-year-calculator';
export const HUB_PATH = '/numerology';
export const landingPath = (c: PersonalYearCampaign) => `/numerology/${c.year}`;
export const monthlyPath = (c: PersonalYearCampaign) => `/numerology/${c.year}/monthly-guide`;
export const reflectionPath = (c: PersonalYearCampaign) => `/numerology/${c.year}/reflection`;

/** A share link: the number's public page (the calculator until those pages exist) plus campaign tags. The canonical address drops the query. */
export const shareUrl = (c: PersonalYearCampaign, n: PersonalYearNumber) =>
  `${SITE}${c.numberPages ? personalYearPath(c, n) : CALCULATOR_PATH}?utm_source=share&utm_medium=referral&utm_campaign=${c.campaignTag}`;

export const CARD_FORMATS = {
  square: { w: 1080, h: 1080, label: 'Square (1080 × 1080)' },
  portrait: { w: 1080, h: 1350, label: 'Portrait (1080 × 1350)' },
  story: { w: 1080, h: 1920, label: 'Story (1080 × 1920)' },
  pinterest: { w: 1000, h: 1500, label: 'Pinterest (1000 × 1500)' },
  landscape: { w: 1200, h: 630, label: 'Link preview (1200 × 630)' },
} as const;
export type CardFormat = keyof typeof CARD_FORMATS;

/** The share card image for a number: the number, the year and the format only. */
export const cardPath = (c: PersonalYearCampaign, n: PersonalYearNumber, format: CardFormat) =>
  `/api/og/personal-year?year=${c.year}&n=${n}&format=${format}`;

export const isPersonalYearNumber = (n: number): n is PersonalYearNumber => Number.isInteger(n) && n >= 1 && n <= 9;
