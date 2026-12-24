// Campaign measurement (decision 1A): a first-party, aggregate count per event, campaign tag and UTC
// day. The request carries the event name and the campaign tag only: no birth date, no Personal Year
// number, no account, no cookie. The server route (app/api/campaign/count) accepts only the names
// below and adds 1 to that day's row; it stores no IP address.

export const CAMPAIGN_EVENTS = [
  /** The website calculator showed a result. */
  'calculator_result',
  /** Share, download and copy on the website result. */
  'share_click', 'download_click', 'copy_click',
  /** The website's Google Play and web app links. */
  'play_click', 'webapp_click',
  /** In the app: the campaign card was shown (at most once per app session), its calendar link, a saved reflection. */
  'app_card_view', 'app_calendar_click', 'app_reflection_saved',
] as const;
export type CampaignEvent = (typeof CAMPAIGN_EVENTS)[number];

export const COUNT_PATH = '/api/campaign/count';
export const isCampaignEvent = (v: unknown): v is CampaignEvent => typeof v === 'string' && (CAMPAIGN_EVENTS as readonly string[]).includes(v);
/** Campaign tags look like personal_year_2027. */
export const isCampaignTag = (v: unknown): v is string => typeof v === 'string' && /^personal_year_\d{4}$/.test(v);

/** Count one event. Fire and forget: a failure, or a browser without fetch, changes nothing for the person. */
export function countEvent(campaign: string, event: CampaignEvent): void {
  try {
    if (typeof fetch !== 'function') return;
    void fetch(COUNT_PATH, {
      method: 'POST', keepalive: true, credentials: 'omit',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ campaign, event }),
    }).catch(() => undefined);
  } catch { /* never let counting affect the page */ }
}

const PLAY = 'https://play.google.com/store/apps/details?id=com.celestialatlas.app';
/** A Play custom store listing parameter: lowercase letters, digits, . - _ ~ (Play's rule). */
export const isPlayListing = (v: string) => /^[a-z0-9._~-]{1,100}$/.test(v);
/**
 * The Google Play listing with an install referrer naming the campaign and where the link was, and
 * optionally a custom store listing (`listing`), which Play ignores until that listing is approved.
 */
export const playUrl = (campaign: string, medium: string, listing: string | null = null) =>
  `${PLAY}${listing && isPlayListing(listing) ? `&listing=${listing}` : ''}&referrer=${encodeURIComponent(`utm_source=website&utm_medium=${medium}&utm_campaign=${campaign}`)}`;
