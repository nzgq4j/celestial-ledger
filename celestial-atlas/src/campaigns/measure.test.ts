import { afterEach, describe, expect, it, vi } from 'vitest';
import { CAMPAIGN_EVENTS, countEvent, isCampaignEvent, isCampaignTag, isPlayListing, playUrl } from './measure';
import { listingFor } from './calculator';
import { CAMPAIGN_2027 } from './personalYear';

afterEach(() => vi.unstubAllGlobals());

describe('campaign measurement', () => {
  it('accepts only the listed events and campaign tags', () => {
    for (const e of CAMPAIGN_EVENTS) expect(isCampaignEvent(e)).toBe(true);
    for (const bad of ['', 'pageview', 'calculator_result ', 1, null]) expect(isCampaignEvent(bad)).toBe(false);
    expect(isCampaignTag('personal_year_2027')).toBe(true);
    for (const bad of ['personal_year_27', 'x', 'personal_year_2027;drop', null]) expect(isCampaignTag(bad)).toBe(false);
  });

  it('sends the event and the campaign only, without credentials', () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    countEvent('personal_year_2027', 'calculator_result');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/campaign/count');
    expect(init.credentials).toBe('omit');
    expect(JSON.parse(init.body)).toEqual({ campaign: 'personal_year_2027', event: 'calculator_result' });
  });

  it('never throws when the request fails', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(() => countEvent('personal_year_2027', 'play_click')).not.toThrow();
  });

  it('builds the Play link with an encoded campaign referrer', () => {
    const u = new URL(playUrl('personal_year_2027', 'calculator'));
    expect(u.searchParams.get('id')).toBe('com.celestialatlas.app');
    expect(u.searchParams.get('referrer')).toBe('utm_source=website&utm_medium=calculator&utm_campaign=personal_year_2027');
  });

  it('opens the campaign\'s Play custom listing during the promotion only', () => {
    expect(CAMPAIGN_2027.playListing).toBe('personal-year-2027');
    expect(isPlayListing(CAMPAIGN_2027.playListing!)).toBe(true);
    const u = new URL(playUrl('personal_year_2027', 'calculator', 'personal-year-2027'));
    expect(u.searchParams.get('id')).toBe('com.celestialatlas.app');
    expect(u.searchParams.get('listing')).toBe('personal-year-2027');
    expect(u.searchParams.get('referrer')).toBe('utm_source=website&utm_medium=calculator&utm_campaign=personal_year_2027');
    // Without a listing, or with one Play would refuse, the link is the main listing.
    expect(new URL(playUrl('personal_year_2027', 'calculator')).searchParams.has('listing')).toBe(false);
    for (const bad of ['Personal-Year', 'a b', 'a&b=c', '', 'x/y']) {
      expect(isPlayListing(bad)).toBe(false);
      expect(new URL(playUrl('personal_year_2027', 'calculator', bad)).searchParams.has('listing')).toBe(false);
    }
    // The promotion runs from December 26 to March 31, in local time.
    expect(listingFor(2027, new Date(2026, 11, 25, 12))).toBeNull();
    expect(listingFor(2027, new Date(2026, 11, 26, 12))).toBe('personal-year-2027');
    expect(listingFor(2027, new Date(2027, 2, 31, 12))).toBe('personal-year-2027');
    expect(listingFor(2027, new Date(2027, 3, 1, 12))).toBeNull();
  });
});
