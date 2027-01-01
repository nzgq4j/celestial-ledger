import { describe, expect, it } from 'vitest';
import { appLinkTarget } from './appLinks';

const SITE = 'https://www.celestialatlas.app';

describe('app links', () => {
  it('opens the screen each shared link belongs to', () => {
    expect(appLinkTarget(`${SITE}/badge?b=first_light&d=2026-12-15&lang=en`)).toEqual({ route: { tab: 'profile', sub: 'badges' } });
    expect(appLinkTarget(`${SITE}/horoscope?sign=leo&period=weekly&d=2026-12-14&lang=en`)).toEqual({
      route: { tab: 'stars', sub: 'horoscope' }, ui: { horoSign: 4, period: 'weekly' },
    });
    expect(appLinkTarget(`${SITE}/tarot?spread=ppf&deck=cat&cards=major-0,cups-3r,swords-10&lang=en`)).toEqual({ route: { tab: 'tarot' } });
    expect(appLinkTarget(`${SITE}/numbers?type=cycles&y=9&m=3&d=1&date=2026-12-16&lang=en`)).toEqual({ route: { tab: 'numbers', sub: 'cycles' } });
    expect(appLinkTarget(`${SITE}/numbers?type=lucky&v=9-14-18-23-32-36&date=2027-01-07&lang=en`)).toEqual({ route: { tab: 'numbers', sub: 'lucky' } });
    expect(appLinkTarget(`${SITE}/ask?a=3&lang=en`)).toEqual({ route: { tab: 'ask' } });
    expect(appLinkTarget(`${SITE}/numbers?type=compat&a=1&b=7`)).toEqual({ route: { tab: 'numbers', sub: 'compat' } });
    expect(appLinkTarget('https://celestialatlas.app/numbers?type=birthday&n=5')).toEqual({ route: { tab: 'numbers', sub: 'core' }, ui: { numSel: 'birthday' } });
  });

  it('keeps only valid horoscope settings', () => {
    expect(appLinkTarget(`${SITE}/horoscope?sign=nope&period=yearly`)).toEqual({ route: { tab: 'stars', sub: 'horoscope' }, ui: {} });
  });

  it('ignores other addresses and other sites', () => {
    expect(appLinkTarget('com.celestialatlas.app://auth-callback?code=x')).toBeNull();
    expect(appLinkTarget('https://example.com/badge?b=first_light')).toBeNull();
    expect(appLinkTarget('http://www.celestialatlas.app/badge')).toBeNull();
    expect(appLinkTarget(`${SITE}/privacy`)).toBeNull();
    expect(appLinkTarget('not a url')).toBeNull();
  });
});
